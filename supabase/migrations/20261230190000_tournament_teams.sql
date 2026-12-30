-- Tournois : un événement auquel s'ajoutent des équipes. Les réglages se modifient avec le droit "events" ; les
-- équipes ne se lisent et ne se modifient que par les fonctions ci-dessous.

create table public.tournaments
(
    event_id  uuid primary key references public.events (id) on delete cascade,
    -- 1 : en 1 contre 1, sans nom d'équipe
    team_size integer not null check (team_size between 1 and 10),
    teams_max integer not null check (teams_max between 2 and 32),
    -- Null : jusqu'au début de l'événement
    closes_at timestamptz
);

create table public.tournament_teams
(
    id         uuid primary key     default gen_random_uuid(),
    event_id   uuid        not null references public.tournaments (event_id) on delete cascade,
    -- Null en 1 contre 1 : c'est le pseudo du joueur, jamais recopié ici
    name       text check (name = btrim(name) and char_length(name) between 1 and 30),
    -- À donner pour faire entrer quelqu'un dans l'équipe
    code       text        not null unique,
    created_at timestamptz not null default now(),
    unique (id, event_id)
);

create unique index tournament_teams_name_idx on public.tournament_teams (event_id, lower(name));

create table public.tournament_players
(
    -- Dans l'ordre d'arrivée : le premier de l'équipe en est le capitaine. Désigne aussi un joueur dans l'API,
    -- sans donner l'identifiant de son compte
    id       bigint primary key generated always as identity,
    event_id uuid not null,
    team_id  uuid not null,
    user_id  uuid not null references auth.users (id) on delete cascade,
    unique (event_id, user_id),
    foreign key (team_id, event_id) references public.tournament_teams (id, event_id) on delete cascade
);

create index tournament_players_team_id_idx on public.tournament_players (team_id, id);
create index tournament_players_user_id_idx on public.tournament_players (user_id);

alter table public.tournaments enable row level security;
alter table public.tournament_teams enable row level security;
alter table public.tournament_players enable row level security;

revoke all on table public.tournaments, public.tournament_teams, public.tournament_players from anon, authenticated;
grant select, insert, update (team_size, teams_max, closes_at), delete on table public.tournaments to authenticated;

create policy "editors manage tournaments" on public.tournaments
    for all to authenticated
    using ((select public.has_permission('events')))
    with check ((select public.has_permission('events')));

-- --- Cohérence ---

create function public.check_tournament()
    returns trigger
    language plpgsql
    security definer
    set search_path = ''
as
$$
begin
    if tg_op = 'INSERT' then
        if exists (select 1 from public.event_registrations r where r.event_id = new.event_id) then
            raise exception 'Cet événement a déjà des inscrits' using errcode = 'P0001', hint = 'has_registrations';
        end if;
    elsif tg_op = 'UPDATE' then
        if new.team_size <> old.team_size
            and exists (select 1 from public.tournament_teams t where t.event_id = new.event_id) then
            raise exception 'Des équipes existent déjà' using errcode = 'P0001', hint = 'has_teams';
        end if;
        if new.teams_max < (select count(*) from public.tournament_teams t where t.event_id = new.event_id) then
            raise exception 'Plus d''équipes que de places' using errcode = 'P0001', hint = 'too_many_teams';
        end if;
    -- La suppression de l'événement lui-même passe : sa ligne n'est déjà plus là
    elsif exists (select 1 from public.tournament_teams t where t.event_id = old.event_id)
        and exists (select 1 from public.events e where e.id = old.event_id) then
        raise exception 'Des équipes existent déjà' using errcode = 'P0001', hint = 'has_teams';
    end if;

    return case when tg_op = 'DELETE' then old else new end;
end;
$$;

revoke execute on function public.check_tournament() from public, anon, authenticated;

create trigger check_tournament
    before insert or update or delete
    on public.tournaments
    for each row
execute function public.check_tournament();

-- Une équipe sans joueur disparaît : départ du dernier, ou suppression de son compte
create function public.remove_empty_team()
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
      and not exists (select 1 from public.tournament_players p where p.team_id = t.id);

    return null;
end;
$$;

revoke execute on function public.remove_empty_team() from public, anon, authenticated;

create trigger remove_empty_team
    after delete
    on public.tournament_players
    for each row
execute function public.remove_empty_team();

-- On s'inscrit à un tournoi par son équipe
drop policy "members register for upcoming events" on public.event_registrations;

create function public.is_tournament(of_event uuid)
    returns boolean
    language sql
    stable
    security definer
    set search_path = ''
as
$$
select exists (select 1 from public.tournaments t where t.event_id = of_event)
$$;

revoke execute on function public.is_tournament(uuid) from public, anon;
grant execute on function public.is_tournament(uuid) to authenticated;

create policy "members register for upcoming events" on public.event_registrations
    for insert to authenticated
    with check (user_id = (select auth.uid())
        and not public.is_tournament(event_id)
        and exists (select 1
                    from public.events e
                    where e.id = event_id
                      and e.published
                      and not e.cancelled
                      and e.starts_at > now()));

-- --- Lecture ---

-- Colonne calculée de l'API : select=*,tournament. Null pour un événement ordinaire
create function public.tournament(event public.events)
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
               'team_count', (select count(*) from public.tournament_teams tt where tt.event_id = t.event_id))
from public.tournaments t
where t.event_id = event.id
$$;

revoke execute on function public.tournament(public.events) from public;
grant execute on function public.tournament(public.events) to anon, authenticated;

-- Les équipes d'un tournoi. Tout le monde voit leur nom (le pseudo, en 1 contre 1), les membres connectés voient
-- aussi les joueurs. Le code n'est donné qu'à l'équipe et aux organisateurs
create function public.list_tournament_teams(of_event uuid)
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
       coalesce(t.name, min(p.username || '#' || lpad(p.tag::text, 4, '0'))),
       case when bool_or(tp.user_id = auth.uid()) or public.has_permission('events') then t.code end,
       coalesce(bool_or(tp.user_id = auth.uid()), false),
       case
           when auth.uid() is not null then
               jsonb_agg(jsonb_build_object(
                                 'id', tp.id,
                                 'username', p.username,
                                 'tag', p.tag,
                                 'mine', tp.user_id = auth.uid())
                         order by tp.id) end
from public.tournament_teams t
         join public.events e on e.id = t.event_id
         join public.tournament_players tp on tp.team_id = t.id
         join public.profiles p on p.id = tp.user_id
where t.event_id = of_event
  and (e.published or public.has_permission('events'))
group by t.id
order by t.created_at, t.id
$$;

revoke execute on function public.list_tournament_teams(uuid) from public;
grant execute on function public.list_tournament_teams(uuid) to anon, authenticated;

-- --- Inscriptions ---

-- Verrouille le tournoi : deux inscriptions simultanées ne dépassent pas les places
create function public.lock_open_tournament(of_event uuid)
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

    if not found then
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

revoke execute on function public.lock_open_tournament(uuid) from public, anon, authenticated;

-- Crée une équipe avec le membre connecté comme capitaine. En 1 contre 1, le nom est ignoré
create function public.create_tournament_team(of_event uuid, team_name text default null)
    returns void
    language plpgsql
    security definer
    set search_path = ''
as
$$
declare
    current_tournament public.tournaments := public.lock_open_tournament(of_event);
    new_team_id        uuid;
begin
    if (select count(*) from public.tournament_teams t where t.event_id = of_event) >=
       current_tournament.teams_max then
        raise exception 'Tournoi complet' using errcode = 'P0001', hint = 'full';
    end if;

    if current_tournament.team_size > 1 and coalesce(btrim(team_name), '') = '' then
        raise exception 'Nom d''équipe manquant' using errcode = '23514';
    end if;

    insert into public.tournament_teams (event_id, name, code)
    values (of_event,
            case when current_tournament.team_size > 1 then btrim(team_name) end,
            upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10)))
    returning id into new_team_id;

    insert into public.tournament_players (event_id, team_id, user_id)
    values (of_event, new_team_id, auth.uid());
end;
$$;

revoke execute on function public.create_tournament_team(uuid, text) from public, anon;
grant execute on function public.create_tournament_team(uuid, text) to authenticated;

create function public.join_tournament_team(of_event uuid, invite_code text)
    returns void
    language plpgsql
    security definer
    set search_path = ''
as
$$
declare
    current_tournament public.tournaments := public.lock_open_tournament(of_event);
    found_team_id      uuid;
begin
    select t.id
    into found_team_id
    from public.tournament_teams t
    where t.event_id = of_event
      and t.code = upper(btrim(invite_code));

    if not found or current_tournament.team_size = 1 then
        raise exception 'Code inconnu' using errcode = 'P0001', hint = 'unknown_code';
    end if;

    if (select count(*) from public.tournament_players p where p.team_id = found_team_id) >=
       current_tournament.team_size then
        raise exception 'Équipe complète' using errcode = 'P0001', hint = 'team_full';
    end if;

    insert into public.tournament_players (event_id, team_id, user_id)
    values (of_event, found_team_id, auth.uid());
end;
$$;

revoke execute on function public.join_tournament_team(uuid, text) from public, anon;
grant execute on function public.join_tournament_team(uuid, text) to authenticated;

-- Retire un joueur : lui-même, le capitaine de son équipe ou un organisateur
create function public.remove_tournament_player(player_id bigint)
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

revoke execute on function public.remove_tournament_player(bigint) from public, anon;
grant execute on function public.remove_tournament_player(bigint) to authenticated;
