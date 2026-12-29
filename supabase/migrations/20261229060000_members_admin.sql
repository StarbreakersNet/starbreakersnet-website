-- Administration des membres depuis /admin : liste, désactivation et suppression d'un compte.
--
-- security definer : les emails et les comptes sont dans le schéma auth, que l'API n'expose pas. Chaque
-- fonction vérifie donc elle-même le droit du membre connecté.

create function public.require_permission(permission text)
    returns void
    language plpgsql
    stable
    set search_path = ''
as
$$
begin
    if not public.has_permission(permission) then
        raise exception 'Droit manquant : %', permission using errcode = '42501';
    end if;
end;
$$;

revoke execute on function public.require_permission(text) from public, anon, authenticated;

-- Les membres, du plus récent au plus ancien, 20 par page. "total" est répété sur chaque ligne.
create function public.list_members(search text default '', page integer default 1)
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
        select p.id,
               p.username,
               p.tag,
               p.first_name,
               p.last_name,
               u.email::text,
               u.email_confirmed_at is not null,
               coalesce(u.banned_until > now(), false),
               u.created_at,
               u.last_sign_in_at,
               r.id,
               r.name,
               count(*) over ()
        from public.profiles p
                 join auth.users u on u.id = p.id
                 left join public.user_roles ur on ur.user_id = p.id
                 left join public.roles r on r.id = ur.role_id
        where needle = ''
           or strpos(lower(concat_ws(' ', p.username || '#' || lpad(p.tag::text, 4, '0'), u.email, p.first_name,
                                     p.last_name)), needle) > 0
        order by u.created_at desc, p.id
        limit page_size offset greatest(coalesce(page, 1) - 1, 0) * page_size;
end;
$$;

-- Un membre qui a un profil de droits ne peut être ni désactivé ni supprimé : il faut d'abord le lui
-- retirer. Cela protège aussi le dernier Administrateur, et son propre compte.
create function public.require_plain_member(member_id uuid)
    returns void
    language plpgsql
    security definer
    set search_path = ''
as
$$
begin
    -- Personne ne reçoit de profil entre cette vérification et la fin de l'action
    lock table public.user_roles in share row exclusive mode;

    if not exists (select 1 from auth.users where id = member_id) then
        raise exception 'Membre introuvable' using errcode = 'P0002', hint = 'not_found';
    end if;

    if exists (select 1 from public.user_roles where user_id = member_id) then
        raise exception 'Ce membre a un profil de droits' using errcode = 'P0001', hint = 'has_role';
    end if;
end;
$$;

revoke execute on function public.require_plain_member(uuid) from public, anon, authenticated;

-- GoTrue refuse la connexion et le renouvellement de session d'un compte dont banned_until n'est pas passé.
-- Une date lointaine plutôt que 'infinity', que GoTrue ne sait pas lire. Le jeton déjà reçu reste accepté
-- jusqu'à son expiration, une heure au plus.
create function public.set_member_disabled(member_id uuid, disabled boolean)
    returns void
    language plpgsql
    security definer
    set search_path = ''
as
$$
begin
    perform public.require_permission('members.disable');
    perform public.require_plain_member(member_id);

    update auth.users
    set banned_until = case when disabled then now() + interval '100 years' end
    where id = member_id;

    if disabled then
        delete from auth.sessions where user_id = member_id;
    end if;
end;
$$;

create function public.delete_member(member_id uuid)
    returns void
    language plpgsql
    security definer
    set search_path = ''
as
$$
begin
    perform public.require_permission('members.delete');
    perform public.require_plain_member(member_id);

    delete from auth.users where id = member_id;
end;
$$;

revoke execute on function public.list_members(text, integer) from public, anon;
revoke execute on function public.set_member_disabled(uuid, boolean) from public, anon;
revoke execute on function public.delete_member(uuid) from public, anon;
grant execute on function public.list_members(text, integer) to authenticated;
grant execute on function public.set_member_disabled(uuid, boolean) to authenticated;
grant execute on function public.delete_member(uuid) to authenticated;
