-- Réglages du site, modifiables depuis /admin par qui a le droit "settings".

-- Tous les droits connus, alignés avec src/types/Permission.ts : en ajouter un ne demande plus que de
-- redéfinir cette fonction.
create function public.all_permissions()
    returns text[]
    language sql
    immutable
    set search_path = ''
as
$$
select array ['slides', 'apps', 'members.read', 'members.disable', 'members.delete', 'roles', 'log', 'settings']
$$;

revoke execute on function public.all_permissions() from public, anon, authenticated;

create or replace function public.is_valid_permissions(value text[])
    returns boolean
    language sql
    immutable
    set search_path = ''
as
$$
select value <@ public.all_permissions()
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
select coalesce((select case when r.full_access then public.all_permissions() else r.permissions end
                 from public.user_roles ur
                          join public.roles r on r.id = ur.role_id
                 where ur.user_id = auth.uid()), '{}')
$$;

create table public.site_settings
(
    -- Une seule ligne
    id                  boolean primary key  default true check (id),
    -- Masque le site aux visiteurs, sans couper l'API
    maintenance         boolean     not null default false,
    -- Vide : le message écrit dans MaintenanceView.vue
    maintenance_message text        not null default '' check (char_length(maintenance_message) <= 200),
    discord_invite      text        not null check (discord_invite ~* '^https?://'),
    -- Placés dans l'adresse d'une page intégrée au site : rien d'autre que des identifiants
    discord_server_id   text        not null check (discord_server_id ~ '^[0-9]{17,20}$'),
    youtube_playlist_id text        not null check (youtube_playlist_id ~ '^[A-Za-z0-9_-]{10,64}$'),
    updated_at          timestamptz not null default now()
);

-- Alignés avec src/models/SiteSettings.ts, que le site utilise quand la base ne répond pas
insert into public.site_settings (discord_invite, discord_server_id, youtube_playlist_id)
values ('https://discord.gg/aVAqbsH2Ca', '674668711566639114', 'PLRyncVRdYNSJIUIHfr8f5Tewxmab2BtIj');

create trigger handle_updated_at
    before update
    on public.site_settings
    for each row
execute procedure extensions.moddatetime(updated_at);

alter table public.site_settings
    enable row level security;

create policy "everyone reads site settings" on public.site_settings
    for select to anon, authenticated
    using (true);

create policy "editors update site settings" on public.site_settings
    for update to authenticated
    using ((select public.has_permission('settings')))
    with check ((select public.has_permission('settings')));

revoke all on table public.site_settings from anon, authenticated;
grant select on table public.site_settings to anon, authenticated;
grant update (maintenance, maintenance_message, discord_invite, discord_server_id, youtube_playlist_id)
    on table public.site_settings to authenticated;

-- Pas log_changes, qui ne cite que les colonnes : le journal dit aussi si la maintenance commence ou finit
create function public.log_site_settings()
    returns trigger
    language plpgsql
    security definer
    set search_path = ''
as
$$
declare
    changes text := concat_ws(', ',
        case when new.maintenance and not old.maintenance then 'Maintenance activée' end,
        case when old.maintenance and not new.maintenance then 'Maintenance terminée' end,
        case when new.maintenance_message <> old.maintenance_message then 'Message de maintenance' end,
        case when new.discord_invite <> old.discord_invite then 'Invitation Discord' end,
        case when new.discord_server_id <> old.discord_server_id then 'Serveur Discord' end,
        case when new.youtube_playlist_id <> old.youtube_playlist_id then 'Playlist du Zap' end);
begin
    if changes <> '' then
        perform public.write_admin_log('admin-settings', 'updated', null, 'Réglages du site', changes);
    end if;

    return null;
end;
$$;

revoke execute on function public.log_site_settings() from public, anon, authenticated;

create trigger log_update after update on public.site_settings
    for each row execute function public.log_site_settings();
