-- Annonces : un bandeau sur l'accueil, entre deux dates. Modifiables depuis /admin par qui a le droit
-- "announcements".

create or replace function public.all_permissions()
    returns text[]
    language sql
    immutable
    set search_path = ''
as
$$
select array ['slides', 'apps', 'announcements', 'members.read', 'members.disable', 'members.delete', 'roles', 'log',
           'settings']
$$;

create table public.announcements
(
    id         uuid primary key     default gen_random_uuid(),
    published  boolean     not null default false,
    text       text        not null check (text = btrim(text) and char_length(text) between 1 and 160),
    -- Passe devant les autres, avec la couleur d'un avertissement
    important  boolean     not null default false,
    -- "javascript:" exécuterait du code chez les visiteurs
    link       text check (link ~* '^https?://'),
    link_label text check (char_length(link_label) between 1 and 30),
    starts_at  timestamptz not null default now(),
    -- Null : jusqu'à ce qu'elle soit masquée
    ends_at    timestamptz,
    updated_at timestamptz not null default now(),
    check (num_nonnulls(link, link_label) in (0, 2)),
    check (ends_at > starts_at)
);

create trigger handle_updated_at
    before update
    on public.announcements
    for each row
execute procedure extensions.moddatetime(updated_at);

alter table public.announcements
    enable row level security;

-- Une annonce programmée ne se lit pas avant sa date
create policy "everyone reads current announcements" on public.announcements
    for select to anon, authenticated
    using ((published and starts_at <= now() and (ends_at is null or ends_at > now()))
        or (select public.has_permission('announcements')));

create policy "editors create announcements" on public.announcements
    for insert to authenticated
    with check ((select public.has_permission('announcements')));

create policy "editors update announcements" on public.announcements
    for update to authenticated
    using ((select public.has_permission('announcements')))
    with check ((select public.has_permission('announcements')));

create policy "editors delete announcements" on public.announcements
    for delete to authenticated
    using ((select public.has_permission('announcements')));

revoke all on table public.announcements from anon, authenticated;
grant select on table public.announcements to anon, authenticated;
grant insert (published, text, important, link, link_label, starts_at, ends_at),
    update (published, text, important, link, link_label, starts_at, ends_at),
    delete on table public.announcements to authenticated;

create trigger log_insert after insert on public.announcements
    referencing new table as new_rows
    for each statement execute function public.log_changes('admin-announcements', 'text', 'Annonces', '[]');
create trigger log_update after update on public.announcements
    referencing old table as old_rows new table as new_rows
    for each statement execute function public.log_changes('admin-announcements', 'text', 'Annonces',
        '[["text", "Texte"], ["published", "État"], ["important", "Ton"], ["link", "Lien"], ["link_label", "Texte du lien"], ["starts_at", "Début"], ["ends_at", "Fin"]]');
create trigger log_delete after delete on public.announcements
    referencing old table as old_rows
    for each statement execute function public.log_changes('admin-announcements', 'text', 'Annonces', '[]');
