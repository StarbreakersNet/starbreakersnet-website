-- Arbre d'un tournoi, en élimination directe. Tous ses matchs sont créés au tirage ; les tours suivants attendent
-- leurs équipes. Le tirage ferme les inscriptions et fige les équipes.

create table public.tournament_matches
(
    id       uuid primary key default gen_random_uuid(),
    event_id uuid     not null references public.tournaments (event_id) on delete cascade,
    -- 1 pour le premier tour
    round    smallint not null check (round between 1 and 5),
    -- De haut en bas, à partir de 0. Le gagnant va au match position / 2 du tour suivant, en a si position est paire
    position smallint not null check (position between 0 and 15),
    team_a   uuid references public.tournament_teams (id) on delete cascade,
    team_b   uuid references public.tournament_teams (id) on delete cascade,
    score_a  smallint check (score_a between 0 and 999),
    score_b  smallint check (score_b between 0 and 999),
    winner   text check (winner in ('a', 'b')),
    -- Au premier tour, une équipe sans adversaire passe directement au suivant
    bye      boolean  not null default false,
    unique (event_id, round, position)
);

alter table public.tournament_matches
    enable row level security;

create policy "everyone reads matches of visible events" on public.tournament_matches
    for select to anon, authenticated
    using (exists (select 1 from public.events e where e.id = event_id));

revoke all on table public.tournament_matches from anon, authenticated;
grant select on table public.tournament_matches to anon, authenticated;

create function public.is_drawn(of_event uuid)
    returns boolean
    language sql
    stable
    security definer
    set search_path = ''
as
$$
select exists (select 1 from public.tournament_matches m where m.event_id = of_event)
$$;

revoke execute on function public.is_drawn(uuid) from public, anon, authenticated;

-- --- Tirage ---

-- Fait entrer le gagnant d'un match au tour suivant, ou l'en retire s'il n'y a plus de gagnant
create function public.place_winner(of_match uuid)
    returns void
    language plpgsql
    security definer
    set search_path = ''
as
$$
declare
    played      public.tournament_matches;
    winner_team uuid;
begin
    select m.* into played from public.tournament_matches m where m.id = of_match;

    winner_team := case played.winner when 'a' then played.team_a when 'b' then played.team_b end;

    update public.tournament_matches m
    set team_a = case when played.position % 2 = 0 then winner_team else m.team_a end,
        team_b = case when played.position % 2 = 1 then winner_team else m.team_b end
    where m.event_id = played.event_id
      and m.round = played.round + 1
      and m.position = played.position / 2;
end;
$$;

revoke execute on function public.place_winner(uuid) from public, anon, authenticated;

-- Crée l'arbre avec ces équipes, de haut en bas
create function public.draw_tournament(of_event uuid, team_ids uuid[])
    returns void
    language plpgsql
    security definer
    set search_path = ''
as
$$
declare
    team_count  integer := coalesce(cardinality(team_ids), 0);
    match_count integer := 1;
    bye_count   integer;
    next_team   integer := 1;
    is_bye      boolean;
    new_match   uuid;
begin
    perform public.require_permission('events');
    perform 1 from public.tournaments t where t.event_id = of_event for update;

    if public.is_drawn(of_event) then
        raise exception 'Arbre déjà créé' using errcode = 'P0001', hint = 'drawn';
    end if;

    if team_count not between 2 and 32
        or team_count <> (select count(*)
                          from public.tournament_teams t
                          where t.event_id = of_event
                            and t.id = any (team_ids)) then
        raise exception 'Équipes non valables' using errcode = '23514';
    end if;

    -- Matchs du premier tour : la moitié de la puissance de 2 qui contient toutes les équipes
    while match_count * 2 < team_count
        loop
            match_count := match_count * 2;
        end loop;

    bye_count := match_count * 2 - team_count;

    insert into public.tournament_matches (event_id, round, position)
    select of_event, r.round, p.position
    from generate_series(2, 5) as r (round),
         generate_series(0, 15) as p (position)
    where p.position < match_count >> (r.round - 1);

    -- Les exemptions sont réparties sur toute la hauteur de l'arbre
    for i in 0..match_count - 1
        loop
            is_bye := (i + 1) * bye_count / match_count > i * bye_count / match_count;

            insert into public.tournament_matches (event_id, round, position, team_a, team_b, bye, winner)
            values (of_event, 1, i, team_ids[next_team], case when not is_bye then team_ids[next_team + 1] end, is_bye,
                    case when is_bye then 'a' end)
            returning id into new_match;

            next_team := next_team + case when is_bye then 1 else 2 end;

            if is_bye then
                perform public.place_winner(new_match);
            end if;
        end loop;

    perform public.write_admin_log('admin-events', 'updated', e.id::text, e.title,
                                   'Arbre créé avec ' || team_count || ' équipes')
    from public.events e
    where e.id = of_event;
end;
$$;

revoke execute on function public.draw_tournament(uuid, uuid[]) from public, anon;
grant execute on function public.draw_tournament(uuid, uuid[]) to authenticated;

-- Supprime l'arbre et ses scores : les inscriptions reprennent si leur date n'est pas passée
create function public.clear_tournament_draw(of_event uuid)
    returns void
    language plpgsql
    security definer
    set search_path = ''
as
$$
begin
    perform public.require_permission('events');

    delete from public.tournament_matches m where m.event_id = of_event;

    if found then
        perform public.write_admin_log('admin-events', 'updated', e.id::text, e.title, 'Arbre supprimé')
        from public.events e
        where e.id = of_event;
    end if;
end;
$$;

revoke execute on function public.clear_tournament_draw(uuid) from public, anon;
grant execute on function public.clear_tournament_draw(uuid) to authenticated;

create function public.remove_tournament_team(of_team uuid)
    returns void
    language plpgsql
    security definer
    set search_path = ''
as
$$
declare
    removed public.tournament_teams;
begin
    perform public.require_permission('events');

    if exists (select 1 from public.tournament_teams t where t.id = of_team and public.is_drawn(t.event_id)) then
        raise exception 'Arbre déjà créé' using errcode = 'P0001', hint = 'drawn';
    end if;

    delete from public.tournament_teams t where t.id = of_team returning t.* into removed;

    if found then
        perform public.write_admin_log('admin-events', 'updated', e.id::text, e.title, 'Une équipe supprimée')
        from public.events e
        where e.id = removed.event_id;
    end if;
end;
$$;

revoke execute on function public.remove_tournament_team(uuid) from public, anon;
grant execute on function public.remove_tournament_team(uuid) to authenticated;

-- --- Équipes figées par le tirage ---

-- Une équipe déjà dans l'arbre y reste, même quand le compte de son dernier joueur est supprimé
create or replace function public.remove_empty_team()
    returns trigger
    language plpgsql
    security definer
    set search_path = ''
as
$$
begin
    delete
    from public.tournament_teams t
    where t.id = old.team_id
      and not exists (select 1 from public.tournament_players p where p.team_id = t.id)
      and not exists (select 1 from public.tournament_matches m where t.id in (m.team_a, m.team_b));

    return null;
end;
$$;

create or replace function public.lock_open_tournament(of_event uuid)
    returns public.tournaments
    language plpgsql
    security definer
    set search_path = ''
as
$$
declare
    found_tournament public.tournaments;
begin
    if auth.uid() is null then
        raise exception 'Aucune session' using errcode = '42501';
    end if;

    select t.*
    into found_tournament
    from public.tournaments t
             join public.events e on e.id = t.event_id
    where t.event_id = of_event
      and e.published
      and not e.cancelled
      and now() < e.starts_at
      and now() < coalesce(t.closes_at, e.starts_at)
        for update of t;

    if not found or public.is_drawn(of_event) then
        raise exception 'Inscriptions closes' using errcode = 'P0001', hint = 'closed';
    end if;

    if exists (select 1
               from public.tournament_players p
               where p.event_id = of_event
                 and p.user_id = auth.uid()) then
        raise exception 'Déjà inscrit' using errcode = 'P0001', hint = 'registered';
    end if;

    return found_tournament;
end;
$$;

create or replace function public.remove_tournament_player(player_id bigint)
    returns void
    language plpgsql
    security definer
    set search_path = ''
as
$$
declare
    player     public.tournament_players;
    captain_id uuid;
begin
    select p.* into player from public.tournament_players p where p.id = player_id;

    select p.user_id
    into captain_id
    from public.tournament_players p
    where p.team_id = player.team_id
    order by p.id
    limit 1;

    if player.id is null
        or auth.uid() is null
        or (auth.uid() not in (player.user_id, captain_id) and not public.has_permission('events')) then
        raise exception 'Joueur introuvable' using errcode = '42501';
    end if;

    perform 1 from public.tournaments t where t.event_id = player.event_id for update;

    if public.is_drawn(player.event_id) then
        raise exception 'Arbre déjà créé' using errcode = 'P0001', hint = 'drawn';
    end if;

    -- Après le début, seul un organisateur change encore les équipes
    if not public.has_permission('events')
        and exists (select 1 from public.events e where e.id = player.event_id and e.starts_at <= now()) then
        raise exception 'Tournoi commencé' using errcode = 'P0001', hint = 'closed';
    end if;

    delete from public.tournament_players p where p.id = player_id;

    if auth.uid() not in (player.user_id, captain_id) then
        perform public.write_admin_log('admin-events', 'updated', e.id::text, e.title, 'Un joueur retiré')
        from public.events e
        where e.id = player.event_id;
    end if;
end;
$$;

-- --- Lecture ---

create or replace function public.tournament(event public.events)
    returns jsonb
    language sql
    stable
    security definer
    set search_path = ''
as
$$
select jsonb_build_object(
               'team_size', t.team_size,
               'teams_max', t.teams_max,
               'closes_at', t.closes_at,
               'team_count', (select count(*) from public.tournament_teams tt where tt.event_id = t.event_id),
               'drawn', public.is_drawn(t.event_id))
from public.tournaments t
where t.event_id = event.id
$$;

-- Une équipe de l'arbre peut ne plus avoir de joueur
create or replace function public.list_tournament_teams(of_event uuid)
    returns table
            (
                id      uuid,
                name    text,
                code    text,
                mine    boolean,
                players jsonb
            )
    language sql
    stable
    security definer
    set search_path = ''
as
$$
select t.id,
       coalesce(t.name, min(p.username || '#' || lpad(p.tag::text, 4, '0')), 'Joueur supprimé'),
       case when bool_or(tp.user_id = auth.uid()) or public.has_permission('events') then t.code end,
       coalesce(bool_or(tp.user_id = auth.uid()), false),
       case
           when auth.uid() is not null then
               coalesce(jsonb_agg(jsonb_build_object(
                                          'id', tp.id,
                                          'username', p.username,
                                          'tag', p.tag,
                                          'mine', tp.user_id = auth.uid())
                                  order by tp.id) filter (where tp.id is not null), '[]') end
from public.tournament_teams t
         join public.events e on e.id = t.event_id
         left join public.tournament_players tp on tp.team_id = t.id
         left join public.profiles p on p.id = tp.user_id
where t.event_id = of_event
  and (e.published or public.has_permission('events'))
group by t.id
order by t.created_at, t.id
$$;

-- --- Journal ---

create function public.log_tournament_settings()
    returns trigger
    language plpgsql
    security definer
    set search_path = ''
as
$$
begin
    perform public.write_admin_log('admin-events', 'updated', e.id::text, e.title,
                                   case tg_op
                                       when 'INSERT' then 'Devient un tournoi'
                                       when 'DELETE' then 'N''est plus un tournoi'
                                       else 'Réglages du tournoi' end)
    from public.events e
    where e.id = coalesce(new.event_id, old.event_id);

    return null;
end;
$$;

revoke execute on function public.log_tournament_settings() from public, anon, authenticated;

create trigger log_settings
    after insert or update or delete
    on public.tournaments
    for each row
execute function public.log_tournament_settings();
