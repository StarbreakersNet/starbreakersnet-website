-- Liste des membres du back office : vues, filtre par profil, tri, nombre de membres par vue et fiche d'un
-- membre. Remplace list_members(search, page).

drop function public.list_members(text, integer);

create function public.member_rows()
    returns table
            (
                id              uuid,
                username        text,
                tag             smallint,
                first_name      text,
                last_name       text,
                email           text,
                confirmed       boolean,
                disabled        boolean,
                created_at      timestamptz,
                last_sign_in_at timestamptz,
                role_id         uuid,
                role_name       text
            )
    language sql
    stable
    security definer
    set search_path = ''
as
$$
select p.id,
       p.username,
       p.tag,
       p.first_name,
       p.last_name,
       u.email::text,
       u.email_confirmed_at is not null,
       coalesce(u.banned_until > now(), false),
       u.created_at,
       -- Une session se prolonge sans nouvelle connexion, pendant des mois : sa dernière prolongation compte
       greatest(u.last_sign_in_at, (select max(s.refreshed_at at time zone 'utc')
                                    from auth.sessions s
                                    where s.user_id = u.id)),
       r.id,
       r.name
from public.profiles p
         join auth.users u on u.id = p.id
         left join public.user_roles ur on ur.user_id = p.id
         left join public.roles r on r.id = ur.role_id
$$;

revoke execute on function public.member_rows() from public, anon, authenticated;

-- 20 membres par page. "total" est répété sur chaque ligne.
-- view : all, roles, unconfirmed ou disabled. role : id d'un profil, vide pour tous.
-- sort : createdAt, username, email ou lastSignInAt, précédé d'un tiret pour l'ordre décroissant.
create function public.list_members(search text default '', view text default 'all', role text default '',
                                    sort text default '-createdAt', page integer default 1)
    returns table
            (
                id              uuid,
                username        text,
                tag             smallint,
                first_name      text,
                last_name       text,
                email           text,
                confirmed       boolean,
                disabled        boolean,
                created_at      timestamptz,
                last_sign_in_at timestamptz,
                role_id         uuid,
                role_name       text,
                total           bigint
            )
    language plpgsql
    stable
    security definer
    set search_path = ''
as
$$
declare
    needle    text    := lower(btrim(coalesce(search, '')));
    page_size integer := 20;
begin
    perform public.require_permission('members.read');

    return query
        select m.*, count(*) over ()
        from public.member_rows() m
        where (needle = ''
            or strpos(lower(concat_ws(' ', m.username || '#' || lpad(m.tag::text, 4, '0'), m.email, m.first_name,
                                      m.last_name)), needle) > 0)
          and case view
                  when 'roles' then m.role_id is not null
                  when 'unconfirmed' then not m.confirmed
                  when 'disabled' then m.disabled
                  else true
            end
          and (coalesce(role, '') = '' or m.role_id::text = role)
        order by case sort when 'username' then lower(m.username) when 'email' then m.email end,
                 case sort when '-username' then lower(m.username) when '-email' then m.email end desc,
                 case sort when 'createdAt' then m.created_at when 'lastSignInAt' then m.last_sign_in_at end nulls first,
                 case sort when '-lastSignInAt' then m.last_sign_in_at end desc nulls last,
                 m.created_at desc,
                 m.id
        limit page_size offset greatest(coalesce(page, 1) - 1, 0) * page_size;
end;
$$;

create function public.count_members()
    returns jsonb
    language plpgsql
    stable
    security definer
    set search_path = ''
as
$$
begin
    perform public.require_permission('members.read');

    return (select jsonb_build_object('all', count(*),
                                      'roles', count(m.role_id),
                                      'unconfirmed', count(*) filter (where not m.confirmed),
                                      'disabled', count(*) filter (where m.disabled))
            from public.member_rows() m);
end;
$$;

-- Null si ce membre n'existe pas
create function public.get_member(member_id uuid)
    returns jsonb
    language plpgsql
    stable
    security definer
    set search_path = ''
as
$$
begin
    perform public.require_permission('members.read');

    return (select to_jsonb(m) from public.member_rows() m where m.id = member_id);
end;
$$;

revoke execute on function public.list_members(text, text, text, text, integer) from public, anon;
revoke execute on function public.count_members() from public, anon;
revoke execute on function public.get_member(uuid) from public, anon;
grant execute on function public.list_members(text, text, text, text, integer) to authenticated;
grant execute on function public.count_members() to authenticated;
grant execute on function public.get_member(uuid) to authenticated;
