-- Administration des profils de droits depuis /admin : les créer, les modifier, les donner aux membres.
--
-- Trois règles, vérifiées ici et pas seulement dans le front :
-- - personne ne donne, ne modifie ni ne retire un droit qu'il n'a pas lui-même ;
-- - seul un Administrateur en nomme ou en retire un autre ;
-- - personne ne change son propre profil. Il reste donc toujours un Administrateur.

create function public.has_full_access()
    returns boolean
    language sql
    stable
    security definer
    set search_path = ''
as
$$
select exists (select 1
               from public.user_roles ur
                        join public.roles r on r.id = ur.role_id
               where ur.user_id = auth.uid()
                 and r.full_access)
$$;

-- Le membre connecté a au moins tous les droits de ce profil
create function public.covers_role(checked_role_id uuid)
    returns boolean
    language sql
    stable
    security definer
    set search_path = ''
as
$$
select coalesce((select case
                            when r.full_access then public.has_full_access()
                            else r.permissions <@ public.my_permissions()
                            end
                 from public.roles r
                 where r.id = checked_role_id), false)
$$;

revoke execute on function public.has_full_access() from public, anon, authenticated;
revoke execute on function public.covers_role(uuid) from public, anon, authenticated;

create function public.list_roles()
    returns table
            (
                id          uuid,
                name        text,
                permissions text[],
                full_access boolean,
                members     bigint,
                -- Peut être donné ou retiré par le membre connecté
                grantable   boolean,
                -- Peut être modifié ou supprimé par le membre connecté
                editable    boolean
            )
    language plpgsql
    stable
    security definer
    set search_path = ''
as
$$
begin
    perform public.require_permission('roles');

    return query
        select r.id,
               r.name,
               r.permissions,
               r.full_access,
               (select count(*) from public.user_roles ur where ur.role_id = r.id),
               public.covers_role(r.id),
               public.covers_role(r.id)
                   and not r.full_access
                   and not exists (select 1
                                   from public.user_roles ur
                                   where ur.role_id = r.id
                                     and ur.user_id = auth.uid())
        from public.roles r
        order by r.full_access desc, lower(r.name);
end;
$$;

create function public.require_editable_role(checked_role_id uuid)
    returns void
    language plpgsql
    stable
    security definer
    set search_path = ''
as
$$
begin
    if not exists (select 1 from public.list_roles() l where l.id = checked_role_id and l.editable) then
        raise exception 'Profil non modifiable' using errcode = '42501', hint = 'not_editable';
    end if;
end;
$$;

revoke execute on function public.require_editable_role(uuid) from public, anon, authenticated;

-- Crée un profil si saved_role_id est null, et renvoie son id
create function public.save_role(saved_role_id uuid, role_name text, role_permissions text[])
    returns uuid
    language plpgsql
    security definer
    set search_path = ''
as
$$
declare
    result uuid;
begin
    perform public.require_permission('roles');

    if (role_permissions <@ public.my_permissions()) is not true then
        raise exception 'Droit que vous n''avez pas' using errcode = '42501', hint = 'not_covered';
    end if;

    if saved_role_id is null then
        insert into public.roles (name, permissions)
        values (btrim(role_name), role_permissions)
        returning roles.id into result;
    else
        perform public.require_editable_role(saved_role_id);

        update public.roles
        set name        = btrim(role_name),
            permissions = role_permissions
        where roles.id = saved_role_id
        returning roles.id into result;
    end if;

    return result;
end;
$$;

-- Un profil encore donné à un membre est protégé par la clé étrangère de user_roles
create function public.delete_role(deleted_role_id uuid)
    returns void
    language plpgsql
    security definer
    set search_path = ''
as
$$
begin
    perform public.require_permission('roles');
    perform public.require_editable_role(deleted_role_id);

    delete from public.roles where id = deleted_role_id;
end;
$$;

-- Donne un profil à un membre, ou le lui retire si new_role_id est null
create function public.set_member_role(member_id uuid, new_role_id uuid)
    returns void
    language plpgsql
    security definer
    set search_path = ''
as
$$
declare
    old_role_id uuid;
begin
    perform public.require_permission('roles');

    -- Deux Administrateurs qui se retirent leur profil en même temps passent l'un après l'autre : le
    -- droit du second est revérifié une fois le premier passé
    lock table public.user_roles in share row exclusive mode;
    perform public.require_permission('roles');

    if member_id = auth.uid() then
        raise exception 'Votre propre profil' using errcode = '42501', hint = 'own_role';
    end if;

    select ur.role_id into old_role_id from public.user_roles ur where ur.user_id = member_id;

    if (old_role_id is not null and not public.covers_role(old_role_id))
        or (new_role_id is not null and not public.covers_role(new_role_id)) then
        raise exception 'Droit que vous n''avez pas' using errcode = '42501', hint = 'not_covered';
    end if;

    if new_role_id is null then
        delete from public.user_roles ur where ur.user_id = member_id;
    else
        if exists (select 1 from auth.users u where u.id = member_id and u.banned_until > now()) then
            raise exception 'Compte désactivé' using errcode = 'P0001', hint = 'disabled';
        end if;

        insert into public.user_roles (user_id, role_id)
        values (member_id, new_role_id)
        on conflict (user_id) do update set role_id = excluded.role_id;
    end if;
end;
$$;

revoke execute on function public.list_roles() from public, anon;
revoke execute on function public.save_role(uuid, text, text[]) from public, anon;
revoke execute on function public.delete_role(uuid) from public, anon;
revoke execute on function public.set_member_role(uuid, uuid) from public, anon;
grant execute on function public.list_roles() to authenticated;
grant execute on function public.save_role(uuid, text, text[]) to authenticated;
grant execute on function public.delete_role(uuid) to authenticated;
grant execute on function public.set_member_role(uuid, uuid) to authenticated;
