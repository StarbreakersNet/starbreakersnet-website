-- Scores d'un tournoi : le gagnant avance seul au tour suivant

-- Scores différents : le plus grand gagne. Sans score, `new_winner` gagne par forfait. Tout à null efface le résultat.
create function public.set_match_result(of_match uuid, new_score_a integer, new_score_b integer, new_winner text)
    returns void
    language plpgsql
    security definer
    set search_path = ''
as
$$
declare
    played public.tournament_matches;
begin
    perform public.require_permission('events');

    -- Verrouille tout l'arbre : le match suivant ne doit pas se jouer pendant la correction de celui-ci
    perform 1
    from public.tournaments t
    where t.event_id = (select m.event_id from public.tournament_matches m where m.id = of_match)
        for update;

    select m.* into played from public.tournament_matches m where m.id = of_match;

    if played.id is null or played.bye or played.team_a is null or played.team_b is null then
        raise exception 'Match non jouable' using errcode = '23514';
    end if;

    if exists (select 1
               from public.tournament_matches m
               where m.event_id = played.event_id
                 and m.round = played.round + 1
                 and m.position = played.position / 2
                 and m.winner is not null) then
        raise exception 'Match suivant déjà joué' using errcode = 'P0001', hint = 'next_played';
    end if;

    if new_score_a is not null or new_score_b is not null then
        if new_score_a is null or new_score_b is null or new_score_a = new_score_b then
            raise exception 'Score sans gagnant' using errcode = '23514';
        end if;

        new_winner := case when new_score_a > new_score_b then 'a' else 'b' end;
    end if;

    update public.tournament_matches m
    set score_a = new_score_a,
        score_b = new_score_b,
        winner  = new_winner
    where m.id = of_match;

    perform public.place_winner(of_match);

    -- Pas de nom : en 1 contre 1, ce serait le pseudo d'un membre
    perform public.write_admin_log('admin-events', 'updated', e.id::text, e.title,
                                   'Tour ' || played.round || ', match ' || played.position + 1 || ' : ' ||
                                   case
                                       when new_winner is null then 'résultat effacé'
                                       when new_score_a is null then 'forfait'
                                       else new_score_a || ' à ' || new_score_b end)
    from public.events e
    where e.id = played.event_id;
end;
$$;

revoke execute on function public.set_match_result(uuid, integer, integer, text) from public, anon;
grant execute on function public.set_match_result(uuid, integer, integer, text) to authenticated;
