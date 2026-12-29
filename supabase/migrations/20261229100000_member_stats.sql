-- Chiffres des membres pour le tableau de bord du back office
create function public.member_stats()
    returns jsonb
    language plpgsql
    stable
    security definer
    set search_path = ''
as
$$
declare
    this_week date := date_trunc('week', now() at time zone 'Europe/Paris')::date;
begin
    perform public.require_permission('members.read');

    return (with members as (select m.created_at, m.last_sign_in_at from public.member_rows() m),
                 -- Les 12 dernières semaines, y compris celles sans inscription
                 signups as (select w.week, count(m.created_at) as count
                             from (select (this_week - 7 * n) as week from generate_series(0, 11) n) w
                                      left join members m
                                                on date_trunc('week', m.created_at at time zone 'Europe/Paris')::date = w.week
                             group by w.week)
            select jsonb_build_object(
                           'total', (select count(*) from members),
                           'recent', (select count(*) from members where created_at > now() - interval '30 days'),
                           'active', (select count(*) from members where last_sign_in_at > now() - interval '7 days'),
                           'signups', (select jsonb_agg(jsonb_build_object('week', s.week, 'count', s.count)
                                                        order by s.week)
                                       from signups s)));
end;
$$;

revoke execute on function public.member_stats() from public, anon;
grant execute on function public.member_stats() to authenticated;
