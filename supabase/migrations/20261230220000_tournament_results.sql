-- Résultats des tournois : le vainqueur avec chaque événement, et la page /tournois dans les apps du menu

-- Null tant que la finale n'est pas jouée. En 1 contre 1, le nom de l'équipe est le pseudo du joueur
create function public.tournament_winner(of_event uuid)
    returns text
    language sql
    stable
    security definer
    set search_path = ''
as
$$
select coalesce(t.name,
                (select p.username || '#' || lpad(p.tag::text, 4, '0')
                 from public.tournament_players tp
                          join public.profiles p on p.id = tp.user_id
                 where tp.team_id = t.id
                 order by tp.id
                 limit 1),
                'Joueur supprimé')
from public.tournament_matches final
         join public.tournament_teams t
              on t.id = case final.winner when 'a' then final.team_a when 'b' then final.team_b end
where final.event_id = of_event
  and final.round = (select max(m.round) from public.tournament_matches m where m.event_id = of_event)
$$;

revoke execute on function public.tournament_winner(uuid) from public, anon, authenticated;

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
               'drawn', public.is_drawn(t.event_id),
               'winner', public.tournament_winner(t.event_id))
from public.tournaments t
where t.event_id = event.id
$$;

-- --- L'app du menu, masquée tant qu'elle n'est pas mise en ligne depuis "Apps du menu" ---

alter table public.apps
    drop constraint apps_route_name_check,
    drop constraint apps_icon_file_check,
    add constraint apps_route_name_check
        check (route_name in ('buroh', 'discord', 'youtube', 'charter', 'events', 'gallery', 'tournaments')),
    add constraint apps_icon_file_check
        check (icon is not null
            or id in ('buroh', 'discord', 'github', 'youtube', 'baskul', 'metrx', 'miroar', 'events', 'gallery',
                      'tournaments'));

insert into public.apps (id, position, published, built_in, name, description, action_label, route_name, color,
                         highlight)
select 'tournaments',
       coalesce(max(position), 0) + 1,
       false,
       true,
       'Tournois',
       'Les tournois des Starbreakers : inscriptions, arbres et résultats.',
       'Voir les tournois',
       'tournaments',
       '#7a6000',
       '#d4ab14'
from public.apps;
