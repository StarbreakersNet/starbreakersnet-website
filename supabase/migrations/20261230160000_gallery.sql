-- Galerie : les captures et les clips des membres. Rien n'est public avant qu'une personne qui a le droit
-- "gallery" ne l'ait validé.

create or replace function public.all_permissions()
    returns text[]
    language sql
    immutable
    set search_path = ''
as
$$
select array ['slides', 'apps', 'announcements', 'events', 'gallery', 'members.read', 'members.disable',
           'members.delete', 'roles', 'log', 'settings']
$$;

create table public.gallery_items
(
    id            uuid primary key     default gen_random_uuid(),
    user_id       uuid        not null default auth.uid() references auth.users (id) on delete cascade,
    status        text        not null default 'pending' check (status in ('pending', 'published', 'refused')),
    title         text        not null check (title = btrim(title) and char_length(title) between 1 and 80),
    game          text        not null default '' check (game = btrim(game) and char_length(game) <= 60),
    -- Une capture : son fichier, sous le même nom dans l'espace privé puis dans l'espace public
    file_path     text unique check (file_path ~ '^[0-9a-f-]{36}\.jpg$'),
    width         integer check (width between 1 and 10000),
    height        integer check (height between 1 and 10000),
    -- Ou un clip : son service et son identifiant, jamais une adresse libre
    clip_provider text check (clip_provider in ('youtube', 'twitch')),
    clip_id       text check (clip_id ~ '^[A-Za-z0-9_-]{1,100}$'),
    -- Montré à l'auteur seulement. Le fichier d'un envoi refusé est supprimé
    refusal       text check (char_length(refusal) between 1 and 300),
    created_at    timestamptz not null default now(),
    -- Dernière validation ou dernier refus
    reviewed_at   timestamptz,
    check (num_nonnulls(file_path, width, height) in (0, 3)),
    check (num_nonnulls(clip_provider, clip_id) in (0, 2)),
    check (num_nonnulls(file_path, clip_id) = 1),
    check ((status = 'refused') = (refusal is not null))
);

create index gallery_items_reviewed_at_idx on public.gallery_items (reviewed_at desc) where status = 'published';
create index gallery_items_user_id_idx on public.gallery_items (user_id);

create function public.stamp_gallery_review()
    returns trigger
    language plpgsql
    set search_path = ''
as
$$
begin
    new.reviewed_at := now();
    return new;
end;
$$;

create trigger stamp_review
    before update of status
    on public.gallery_items
    for each row
    when (new.status is distinct from old.status)
execute function public.stamp_gallery_review();

-- --- Limite des envois en attente, 10 par membre ---

-- Les fichiers comptent aussi : un envoi abandonné laisse un fichier sans ligne
create function public.can_send_to_gallery()
    returns boolean
    language sql
    stable
    security definer
    set search_path = ''
as
$$
select auth.uid() is not null
           and (select count(*)
                from public.gallery_items i
                where i.user_id = auth.uid()
                  and i.status = 'pending') < 10
           and (select count(*)
                from storage.objects o
                where o.bucket_id = 'gallery-pending'
                  and o.owner_id = auth.uid()::text) <= 10
$$;

revoke execute on function public.can_send_to_gallery() from public, anon;
grant execute on function public.can_send_to_gallery() to authenticated;

create function public.owns_pending_file(path text)
    returns boolean
    language sql
    stable
    security definer
    set search_path = ''
as
$$
select exists (select 1
               from storage.objects o
               where o.bucket_id = 'gallery-pending'
                 and o.name = path
                 and o.owner_id = auth.uid()::text)
$$;

revoke execute on function public.owns_pending_file(text) from public, anon;
grant execute on function public.owns_pending_file(text) to authenticated;

-- Le propriétaire d'un fichier publié est, pour Supabase, la personne qui l'a validé : l'auteur se lit ici
create function public.is_gallery_author(path text)
    returns boolean
    language sql
    stable
    security definer
    set search_path = ''
as
$$
select exists (select 1 from public.gallery_items i where i.file_path = path and i.user_id = auth.uid())
$$;

revoke execute on function public.is_gallery_author(text) from public, anon;
grant execute on function public.is_gallery_author(text) to authenticated;

-- --- Droits sur les lignes ---

alter table public.gallery_items
    enable row level security;

create policy "authors and moderators target gallery items" on public.gallery_items
    for select to authenticated
    using (user_id = (select auth.uid()) or (select public.has_permission('gallery')));

create policy "members send gallery items" on public.gallery_items
    for insert to authenticated
    with check (user_id = (select auth.uid())
        and status = 'pending'
        and public.can_send_to_gallery()
        and (file_path is null or public.owns_pending_file(file_path)));

create policy "moderators update gallery items" on public.gallery_items
    for update to authenticated
    using ((select public.has_permission('gallery')))
    with check ((select public.has_permission('gallery')));

create policy "authors and moderators delete gallery items" on public.gallery_items
    for delete to authenticated
    using (user_id = (select auth.uid()) or (select public.has_permission('gallery')));

-- "id" seul est lisible, pour viser une ligne : le reste se lit par la vue gallery_feed
revoke all on table public.gallery_items from anon, authenticated;
grant select (id),
    insert (title, game, file_path, width, height, clip_provider, clip_id),
    update (title, game, status, refusal),
    delete on table public.gallery_items to authenticated;

-- --- Lecture ---

-- Tout ce qui se lit de la galerie, avec le pseudo de l'auteur mais jamais son identifiant. La vue lit la table
-- avec les droits de son propriétaire : ses conditions remplacent les règles de lecture
create view public.gallery_feed
            with (security_barrier) as
select i.id,
       i.status,
       i.title,
       i.game,
       i.file_path,
       i.width,
       i.height,
       i.clip_provider,
       i.clip_id,
       i.refusal,
       i.created_at,
       i.reviewed_at,
       p.username                                       as author_username,
       p.tag                                            as author_tag,
       coalesce(i.user_id = (select auth.uid()), false) as is_mine
from public.gallery_items i
         join public.profiles p on p.id = i.user_id
where i.status = 'published'
   or i.user_id = (select auth.uid())
   or (select public.has_permission('gallery'));

revoke all on table public.gallery_feed from anon, authenticated;
grant select on table public.gallery_feed to anon, authenticated;

-- Les jeux des médias publiés, du plus montré au moins montré
create function public.list_gallery_games()
    returns setof text
    language sql
    stable
    security definer
    set search_path = ''
as
$$
select i.game
from public.gallery_items i
where i.status = 'published'
  and i.game <> ''
group by i.game
order by count(*) desc, i.game
$$;

revoke execute on function public.list_gallery_games() from public;
grant execute on function public.list_gallery_games() to anon, authenticated;

-- --- Fichiers : un espace privé avant la validation, un espace public après ---

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('gallery-pending', 'gallery-pending', false, 10485760, array ['image/jpeg']),
       ('gallery', 'gallery', true, 10485760, array ['image/jpeg']);

-- Un nom déjà pris par un envoi est refusé : sinon, un membre pourrait remplacer sa capture juste avant sa validation
create policy "members add pending gallery files" on storage.objects
    for insert to authenticated
    with check (bucket_id = 'gallery-pending'
        and name ~ '^[0-9a-f-]{36}\.jpg$'
        and not public.is_gallery_author(name)
        and public.can_send_to_gallery());

create policy "authors and moderators read gallery files" on storage.objects
    for select to authenticated
    using (bucket_id in ('gallery-pending', 'gallery')
        and ((select public.has_permission('gallery'))
            or (bucket_id = 'gallery-pending' and owner_id = (select auth.uid()::text))
            or public.is_gallery_author(name)));

-- Passer un fichier d'un espace à l'autre est une modification de sa ligne
create policy "moderators move gallery files" on storage.objects
    for update to authenticated
    using (bucket_id in ('gallery-pending', 'gallery') and (select public.has_permission('gallery')))
    with check (bucket_id in ('gallery-pending', 'gallery') and (select public.has_permission('gallery')));

create policy "authors and moderators delete gallery files" on storage.objects
    for delete to authenticated
    using (bucket_id in ('gallery-pending', 'gallery')
        and ((select public.has_permission('gallery'))
            or (bucket_id = 'gallery-pending' and owner_id = (select auth.uid()::text))
            or public.is_gallery_author(name)));

-- --- Journal : seulement ce que fait la modération, pas les envois des membres ---

alter table public.admin_log
    drop constraint admin_log_action_check,
    add constraint admin_log_action_check
        check (action in ('created', 'updated', 'published', 'hidden', 'reordered', 'deleted', 'disabled', 'enabled',
                          'role_changed', 'refused'));

create function public.log_gallery_review()
    returns trigger
    language plpgsql
    security definer
    set search_path = ''
as
$$
declare
    changes text;
begin
    if tg_op = 'DELETE' then
        -- Ni l'auteur qui retire son envoi, ni la suppression d'un compte, qui a déjà sa ligne
        if auth.uid() <> old.user_id and exists (select 1 from auth.users u where u.id = old.user_id) then
            perform public.write_admin_log('admin-gallery', 'deleted', old.id::text, old.title);
        end if;
    elsif new.status <> old.status then
        perform public.write_admin_log('admin-gallery', new.status, new.id::text, new.title, new.refusal);
    else
        changes := concat_ws(', ', case when new.title <> old.title then 'Titre' end,
                             case when new.game <> old.game then 'Jeu' end);
        if changes <> '' then
            perform public.write_admin_log('admin-gallery', 'updated', new.id::text, new.title, changes);
        end if;
    end if;

    return null;
end;
$$;

revoke execute on function public.log_gallery_review() from public, anon, authenticated;

create trigger log_review
    after update or delete
    on public.gallery_items
    for each row
execute function public.log_gallery_review();

-- --- L'app du menu, masquée tant qu'elle n'est pas mise en ligne depuis "Apps du menu" ---

alter table public.apps
    drop constraint apps_route_name_check,
    drop constraint apps_icon_file_check,
    add constraint apps_route_name_check
        check (route_name in ('buroh', 'discord', 'youtube', 'charter', 'events', 'gallery')),
    add constraint apps_icon_file_check
        check (icon is not null
            or id in ('buroh', 'discord', 'github', 'youtube', 'baskul', 'metrx', 'miroar', 'events', 'gallery'));

insert into public.apps (id, position, published, built_in, name, description, action_label, route_name, color,
                         highlight)
select 'gallery',
       coalesce(max(position), 0) + 1,
       false,
       true,
       'Galerie',
       'Les plus belles captures et les meilleurs clips des Starbreakers.',
       'Voir la galerie',
       'gallery',
       '#0d62ad',
       '#46a2f2'
from public.apps;
