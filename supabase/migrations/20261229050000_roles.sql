-- Profils de droits du back office (/admin). Un profil est une liste de droits, un membre a au plus un
-- profil, et un membre sans profil n'a accès à rien.
--
-- Nommés "roles" ici : public.profiles contient déjà les profils des membres (pseudo, nom).
--
-- Donner le profil Administrateur à un premier membre, depuis Studio :
--   insert into public.user_roles (user_id, role_id)
--   select u.id, r.id from auth.users u, public.roles r where u.email = '…' and r.full_access;

-- Droits connus, alignés avec src/types/Permission.ts
create function public.is_valid_permissions(value text[])
    returns boolean
    language sql
    immutable
    set search_path = ''
as
$$
select value <@ array ['slides', 'apps', 'members.read', 'members.disable', 'members.delete', 'roles']
           and array_position(value, null) is null
$$;

create table public.roles
(
    id          uuid primary key     default gen_random_uuid(),
    name        text        not null check (name = btrim(name) and char_length(name) between 1 and 40),
    permissions text[]      not null default '{}' check (public.is_valid_permissions(permissions)),
    -- Tous les droits, y compris ceux ajoutés plus tard
    full_access boolean     not null default false,
    updated_at  timestamptz not null default now()
);

create unique index roles_name_key on public.roles (lower(name));
create unique index roles_full_access_key on public.roles (full_access) where full_access;

insert into public.roles (name, full_access)
values ('Administrateur', true);

create table public.user_roles
(
    user_id uuid primary key references auth.users (id) on delete cascade,
    role_id uuid not null references public.roles (id) on delete restrict
);

create index user_roles_role_id_idx on public.user_roles (role_id);

create trigger handle_updated_at
    before update
    on public.roles
    for each row
execute procedure extensions.moddatetime(updated_at);

-- Aucune policy : ces deux tables ne se lisent et ne s'écrivent que par des fonctions security definer,
-- qui empêchent un membre de se donner des droits qu'il n'a pas.
alter table public.roles
    enable row level security;
alter table public.user_roles
    enable row level security;

revoke all on table public.roles, public.user_roles from anon, authenticated;

-- Droits du membre connecté, vide sans session ou sans profil
create function public.my_permissions()
    returns text[]
    language sql
    stable
    security definer
    set search_path = ''
as
$$
select coalesce((select case
                            when r.full_access then array ['slides', 'apps', 'members.read', 'members.disable',
                                'members.delete', 'roles']
                            else r.permissions
                            end
                 from public.user_roles ur
                          join public.roles r on r.id = ur.role_id
                 where ur.user_id = auth.uid()), '{}')
$$;

create function public.has_permission(permission text)
    returns boolean
    language sql
    stable
    set search_path = ''
as
$$
select permission = any (public.my_permissions())
$$;

revoke execute on function public.is_valid_permissions(text[]) from public, anon;
revoke execute on function public.my_permissions() from public;
revoke execute on function public.has_permission(text) from public;
grant execute on function public.my_permissions() to anon, authenticated;
grant execute on function public.has_permission(text) to anon, authenticated;

-- Le dernier Administrateur ne peut pas supprimer son compte : plus personne ne pourrait en nommer un autre
create or replace function public.delete_own_account()
    returns void
    language plpgsql
    security definer
    set search_path = ''
as
$$
declare
    current_id uuid := auth.uid();
begin
    if current_id is null then
        raise exception 'Aucune session' using errcode = '42501';
    end if;

    -- Deux Administrateurs qui suppriment leur compte en même temps passent l'un après l'autre
    lock table public.user_roles in share row exclusive mode;

    if exists (select 1
               from public.user_roles ur
                        join public.roles r on r.id = ur.role_id
               where ur.user_id = current_id
                 and r.full_access)
        and not exists (select 1
                        from public.user_roles ur
                                 join public.roles r on r.id = ur.role_id
                        where ur.user_id <> current_id
                          and r.full_access) then
        raise exception 'Dernier administrateur' using errcode = 'P0001', hint = 'last_admin';
    end if;

    delete from auth.users where id = current_id;
end;
$$;
