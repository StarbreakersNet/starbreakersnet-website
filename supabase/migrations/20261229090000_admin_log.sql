-- Journal du back office : qui a fait quoi, et quand. Écrit par la base elle-même, il ne peut être ni oublié
-- par le front, ni modifié. Ce qui est fait sans session (Studio, migrations) n'y est pas.

-- Le nouveau droit "log", aligné avec src/types/Permission.ts
create or replace function public.is_valid_permissions(value text[])
    returns boolean
    language sql
    immutable
    set search_path = ''
as
$$
select value <@ array ['slides', 'apps', 'members.read', 'members.disable', 'members.delete', 'roles', 'log']
           and array_position(value, null) is null
$$;

create or replace function public.my_permissions()
    returns text[]
    language sql
    stable
    security definer
    set search_path = ''
as
$$
select coalesce((select case
                            when r.full_access then array ['slides', 'apps', 'members.read', 'members.disable',
                                'members.delete', 'roles', 'log']
                            else r.permissions
                            end
                 from public.user_roles ur
                          join public.roles r on r.id = ur.role_id
                 where ur.user_id = auth.uid()), '{}')
$$;

create table public.admin_log
(
    id          bigint generated always as identity primary key,
    at          timestamptz not null default now(),
    actor_id    uuid references auth.users (id) on delete set null,
    -- Écran du back office concerné, voir src/models/AdminModule.ts
    module      text        not null,
    action      text        not null check (action in ('created', 'updated', 'published', 'hidden', 'reordered',
                                                       'deleted', 'disabled', 'enabled', 'role_changed')),
    target_id   text,
    -- Null pour un membre : son pseudo est lu dans son profil, et disparaît donc avec son compte
    target_name text,
    detail      text
);

create index admin_log_target_id_idx on public.admin_log (target_id);
create index admin_log_actor_id_idx on public.admin_log (actor_id);

-- Aucune policy : le journal ne se lit que par list_admin_log
alter table public.admin_log
    enable row level security;
revoke all on table public.admin_log from anon, authenticated;

create function public.write_admin_log(module text, action text, target_id text, target_name text,
                                       detail text default null)
    returns void
    language sql
    security definer
    set search_path = ''
as
$$
insert into public.admin_log (actor_id, module, action, target_id, target_name, detail)
select auth.uid(), module, action, target_id, target_name, nullif(detail, '')
where auth.uid() is not null
$$;

revoke execute on function public.write_admin_log(text, text, text, text, text) from public, anon, authenticated;

-- --- Diapos, apps et profils de droits ---

-- Arguments du trigger : le module, la colonne du nom, le nom de la liste, et les colonnes à citer, avec leur
-- libellé, dans l'ordre d'affichage. Une ligne par élément, sauf un changement d'ordre, qui n'en fait qu'une.
create function public.log_changes()
    returns trigger
    language plpgsql
    security definer
    set search_path = ''
as
$$
declare
    labels  jsonb := tg_argv[3]::jsonb;
    changed record;
begin
    if tg_op = 'INSERT' then
        perform public.write_admin_log(tg_argv[0], 'created', r.item ->> 'id', r.item ->> tg_argv[1])
        from (select to_jsonb(n) as item from new_rows n) r;
        return null;
    end if;

    if tg_op = 'DELETE' then
        perform public.write_admin_log(tg_argv[0], 'deleted', r.item ->> 'id', r.item ->> tg_argv[1])
        from (select to_jsonb(o) as item from old_rows o) r;
        return null;
    end if;

    for changed in
        select n.item,
               array(select f.key
                     from jsonb_each(n.item) f
                     where f.key not in ('position', 'updated_at')
                       and f.value is distinct from o.item -> f.key) as columns
        from (select to_jsonb(r) as item from new_rows r) n
                 join (select to_jsonb(r) as item from old_rows r) o on o.item ->> 'id' = n.item ->> 'id'
        loop
            if changed.columns = array ['published'] then
                perform public.write_admin_log(tg_argv[0],
                                               case when (changed.item ->> 'published')::boolean
                                                        then 'published' else 'hidden' end,
                                               changed.item ->> 'id', changed.item ->> tg_argv[1]);
            elsif cardinality(changed.columns) > 0 then
                perform public.write_admin_log(tg_argv[0], 'updated', changed.item ->> 'id',
                                               changed.item ->> tg_argv[1],
                                               (select string_agg(l.item ->> 1, ', ' order by l.rank)
                                                from jsonb_array_elements(labels) with ordinality as l (item, rank)
                                                where l.item ->> 0 = any (changed.columns)));
            end if;
        end loop;

    if exists (select 1
               from (select to_jsonb(r) as item from new_rows r) n
                        join (select to_jsonb(r) as item from old_rows r) o on o.item ->> 'id' = n.item ->> 'id'
               where n.item -> 'position' is distinct from o.item -> 'position') then
        perform public.write_admin_log(tg_argv[0], 'reordered', null, tg_argv[2]);
    end if;

    return null;
end;
$$;

revoke execute on function public.log_changes() from public, anon, authenticated;

create trigger log_insert after insert on public.slides
    referencing new table as new_rows
    for each statement execute function public.log_changes('admin-slides', 'title', 'Carrousel', '[]');
create trigger log_update after update on public.slides
    referencing old table as old_rows new table as new_rows
    for each statement execute function public.log_changes('admin-slides', 'title', 'Carrousel',
        '[["title", "Titre"], ["description", "Description"], ["published", "État"], ["layout", "Place du texte"], ["color", "Couleur"], ["video_src", "Vidéo"], ["subject_src", "Image"], ["actions", "Boutons"]]');
create trigger log_delete after delete on public.slides
    referencing old table as old_rows
    for each statement execute function public.log_changes('admin-slides', 'title', 'Carrousel', '[]');

create trigger log_insert after insert on public.apps
    referencing new table as new_rows
    for each statement execute function public.log_changes('admin-apps', 'name', 'Apps du menu', '[]');
create trigger log_update after update on public.apps
    referencing old table as old_rows new table as new_rows
    for each statement execute function public.log_changes('admin-apps', 'name', 'Apps du menu',
        '[["name", "Nom"], ["description", "Description"], ["published", "État"], ["route_name", "Page"], ["external_link", "Lien"], ["action_label", "Bouton"], ["icon", "Icône"], ["color", "Couleur"], ["highlight", "Reflet"]]');
create trigger log_delete after delete on public.apps
    referencing old table as old_rows
    for each statement execute function public.log_changes('admin-apps', 'name', 'Apps du menu', '[]');

create trigger log_insert after insert on public.roles
    referencing new table as new_rows
    for each statement execute function public.log_changes('admin-roles', 'name', 'Profils de droits', '[]');
create trigger log_update after update on public.roles
    referencing old table as old_rows new table as new_rows
    for each statement execute function public.log_changes('admin-roles', 'name', 'Profils de droits',
        '[["name", "Nom"], ["permissions", "Droits"]]');
create trigger log_delete after delete on public.roles
    referencing old table as old_rows
    for each statement execute function public.log_changes('admin-roles', 'name', 'Profils de droits', '[]');

-- --- Membres ---

create function public.log_member_role()
    returns trigger
    language plpgsql
    security definer
    set search_path = ''
as
$$
declare
    member_id uuid := case when tg_op = 'DELETE' then old.user_id else new.user_id end;
    old_name  text := 'Aucun profil';
    new_name  text := 'Aucun profil';
begin
    if tg_op <> 'INSERT' then
        select r.name into old_name from public.roles r where r.id = old.role_id;
    end if;
    if tg_op <> 'DELETE' then
        select r.name into new_name from public.roles r where r.id = new.role_id;
    end if;

    -- Un compte supprimé perd aussi son profil : ce n'est pas un changement de profil
    if old_name <> new_name and exists (select 1 from public.profiles p where p.id = member_id) then
        perform public.write_admin_log('admin-members', 'role_changed', member_id::text, null,
                                       old_name || ' → ' || new_name);
    end if;

    return null;
end;
$$;

revoke execute on function public.log_member_role() from public, anon, authenticated;

create trigger log_change after insert or update or delete on public.user_roles
    for each row execute function public.log_member_role();

-- Les deux fonctions de la migration members_admin, avec leur ligne dans le journal
create or replace function public.set_member_disabled(member_id uuid, disabled boolean)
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

    perform public.write_admin_log('admin-members', case when disabled then 'disabled' else 'enabled' end,
                                   member_id::text, null);
end;
$$;

create or replace function public.delete_member(member_id uuid)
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

    perform public.write_admin_log('admin-members', 'deleted', member_id::text, null);
end;
$$;

-- --- Lecture ---

-- 20 actions par page, de la plus récente à la plus ancienne. "total" est répété sur chaque ligne.
-- only_module et target : vides pour tout lire.
create function public.list_admin_log(search text default '', only_module text default '', target text default '',
                                      page integer default 1)
    returns table
            (
                id          text,
                at          timestamptz,
                actor_id    uuid,
                actor_name  text,
                module      text,
                action      text,
                target_id   text,
                target_name text,
                detail      text,
                total       bigint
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
    perform public.require_permission('log');

    return query
        with entries as (select l.id,
                                l.at,
                                l.actor_id,
                                coalesce(actor.username, 'Compte supprimé') as actor_name,
                                l.module,
                                l.action,
                                l.target_id,
                                coalesce(l.target_name, member.username, 'Compte supprimé') as target_name,
                                l.detail
                         from public.admin_log l
                                  left join public.profiles actor on actor.id = l.actor_id
                                  left join public.profiles member
                                            on l.target_name is null and member.id::text = l.target_id)
        select e.id::text,
               e.at,
               e.actor_id,
               e.actor_name,
               e.module,
               e.action,
               e.target_id,
               e.target_name,
               e.detail,
               count(*) over ()
        from entries e
        where (coalesce(only_module, '') = '' or e.module = only_module)
          and (coalesce(target, '') = '' or e.target_id = target)
          and (needle = '' or strpos(lower(e.actor_name || ' ' || e.target_name), needle) > 0)
        order by e.at desc, e.id desc
        limit page_size offset greatest(coalesce(page, 1) - 1, 0) * page_size;
end;
$$;

revoke execute on function public.list_admin_log(text, text, text, integer) from public, anon;
grant execute on function public.list_admin_log(text, text, text, integer) to authenticated;
