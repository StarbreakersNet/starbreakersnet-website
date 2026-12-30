-- Événements : l'agenda public et ses fiches. Modifiables depuis /admin par qui a le droit "events".

create or replace function public.all_permissions()
    returns text[]
    language sql
    immutable
    set search_path = ''
as
$$
select array ['slides', 'apps', 'announcements', 'events', 'members.read', 'members.disable', 'members.delete',
           'roles', 'log', 'settings']
$$;

create table public.events
(
    id          uuid primary key     default gen_random_uuid(),
    published   boolean     not null default false,
    -- La fiche reste en ligne, marquée annulée
    cancelled   boolean     not null default false,
    title       text        not null check (title = btrim(title) and char_length(title) between 1 and 80),
    game        text        not null default '' check (char_length(game) <= 60),
    description text        not null default '' check (char_length(description) <= 3000),
    -- Fichier envoyé depuis /admin, ou lien externe
    image_src   text check (image_src ~* '^https?://'),
    place       text        not null default '' check (char_length(place) <= 100),
    starts_at   timestamptz not null,
    ends_at     timestamptz not null,
    -- Null : places illimitées
    seats       integer check (seats between 1 and 1000),
    updated_at  timestamptz not null default now(),
    check (ends_at > starts_at)
);

create index events_starts_at_idx on public.events (starts_at);

create trigger handle_updated_at
    before update
    on public.events
    for each row
execute procedure extensions.moddatetime(updated_at);

alter table public.events
    enable row level security;

create policy "everyone reads published events" on public.events
    for select to anon, authenticated
    using (published or (select public.has_permission('events')));

create policy "editors create events" on public.events
    for insert to authenticated
    with check ((select public.has_permission('events')));

create policy "editors update events" on public.events
    for update to authenticated
    using ((select public.has_permission('events')))
    with check ((select public.has_permission('events')));

create policy "editors delete events" on public.events
    for delete to authenticated
    using ((select public.has_permission('events')));

revoke all on table public.events from anon, authenticated;
grant select on table public.events to anon, authenticated;
grant insert (published, cancelled, title, game, description, image_src, place, starts_at, ends_at, seats),
    update (published, cancelled, title, game, description, image_src, place, starts_at, ends_at, seats),
    delete on table public.events to authenticated;

create trigger log_insert after insert on public.events
    referencing new table as new_rows
    for each statement execute function public.log_changes('admin-events', 'title', 'Événements', '[]');
create trigger log_update after update on public.events
    referencing old table as old_rows new table as new_rows
    for each statement execute function public.log_changes('admin-events', 'title', 'Événements',
        '[["title", "Titre"], ["published", "État"], ["cancelled", "Annulation"], ["game", "Jeu"], ["description", "Description"], ["image_src", "Image"], ["place", "Lieu"], ["starts_at", "Début"], ["ends_at", "Fin"], ["seats", "Places"]]');
create trigger log_delete after delete on public.events
    referencing old table as old_rows
    for each statement execute function public.log_changes('admin-events', 'title', 'Événements', '[]');

-- --- Images des événements ---

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('events', 'events', true, 10485760, array ['image/png', 'image/jpeg', 'image/webp', 'image/avif']);

create policy "editors read event files" on storage.objects
    for select to authenticated
    using (bucket_id = 'events' and (select public.has_permission('events')));

create policy "editors add event files" on storage.objects
    for insert to authenticated
    with check (bucket_id = 'events' and (select public.has_permission('events')));

create policy "editors delete event files" on storage.objects
    for delete to authenticated
    using (bucket_id = 'events' and (select public.has_permission('events')));

-- --- L'app du menu, masquée tant qu'elle n'est pas mise en ligne depuis "Apps du menu" ---

alter table public.apps
    drop constraint apps_route_name_check,
    drop constraint apps_check1,
    add constraint apps_route_name_check
        check (route_name in ('buroh', 'discord', 'youtube', 'charter', 'events')),
    add constraint apps_icon_file_check
        check (icon is not null
            or id in ('buroh', 'discord', 'github', 'youtube', 'baskul', 'metrx', 'miroar', 'events'));

insert into public.apps (id, position, published, built_in, name, description, action_label, route_name, color,
                         highlight)
select 'events',
       coalesce(max(position), 0) + 1,
       false,
       true,
       'Événements',
       'Les prochaines soirées des Starbreakers, et comment les rejoindre.',
       'Voir l''agenda',
       'events',
       '#a8480a',
       '#ec8a2b'
from public.apps;
