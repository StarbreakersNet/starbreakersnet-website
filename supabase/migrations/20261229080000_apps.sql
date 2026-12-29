-- Apps du menu de l'accueil, modifiables depuis /admin par qui a le droit "apps".
create table public.apps
(
    id            text primary key     default gen_random_uuid()::text,
    position      integer     not null default 0,
    published     boolean     not null default false,
    -- App du site lui-même, dont la page existe toujours : elle se masque, mais ne se supprime pas
    built_in      boolean     not null default false,
    name          text        not null check (char_length(name) between 1 and 30),
    description   text        not null default '' check (char_length(description) <= 200),
    action_label  text        not null check (char_length(action_label) between 1 and 40),
    -- Page du site, ou lien externe. "javascript:" exécuterait du code chez les visiteurs
    route_name    text check (route_name in ('buroh', 'discord', 'youtube', 'charter')),
    external_link text check (external_link ~* '^https?://'),
    color         text        not null check (color ~ '^#[0-9a-f]{6}$'),
    highlight     text        not null check (highlight ~ '^#[0-9a-f]{6}$'),
    -- SVG envoyé depuis /admin. Null : fichier du site, public/apps/<id>.svg.
    -- Le front n'en affiche que les tracés (src/utils/svgIcon.ts), quel que soit son contenu.
    icon          text check (char_length(icon) <= 50000),
    updated_at    timestamptz not null default now(),
    check (num_nonnulls(route_name, external_link) = 1),
    check (icon is not null or id in ('buroh', 'discord', 'github', 'youtube', 'baskul', 'metrx', 'miroar'))
);

create trigger handle_updated_at
    before update
    on public.apps
    for each row
execute procedure extensions.moddatetime(updated_at);

alter table public.apps
    enable row level security;

create policy "everyone reads published apps" on public.apps
    for select to anon, authenticated
    using (published or (select public.has_permission('apps')));

create policy "editors create apps" on public.apps
    for insert to authenticated
    with check ((select public.has_permission('apps')));

create policy "editors update apps" on public.apps
    for update to authenticated
    using ((select public.has_permission('apps')))
    with check ((select public.has_permission('apps')));

create policy "editors delete apps" on public.apps
    for delete to authenticated
    using (not built_in and (select public.has_permission('apps')));

-- "id" et "built_in" ne sont pas dans la liste : ils ne se choisissent pas depuis l'API
revoke all on table public.apps from anon, authenticated;
grant select on table public.apps to anon, authenticated;
grant insert (position, published, name, description, action_label, route_name, external_link, color, highlight, icon),
    update (position, published, name, description, action_label, route_name, external_link, color, highlight, icon),
    delete on table public.apps to authenticated;

-- Nouvel ordre du menu, en une fois. Sans security definer : les policies s'appliquent.
create function public.reorder_apps(app_ids text[])
    returns void
    language sql
    set search_path = ''
as
$$
update public.apps a
set position = ordered.position
from unnest(app_ids) with ordinality as ordered (id, position)
where a.id = ordered.id
$$;

revoke execute on function public.reorder_apps(text[]) from public, anon;
grant execute on function public.reorder_apps(text[]) to authenticated;

-- Les apps écrites jusqu'ici dans le code
insert into public.apps (id, position, published, built_in, name, description, action_label, route_name,
                         external_link, color, highlight)
values ('buroh', 1, true, true, 'Buroh', 'Votre bureau personnel, avec vos widgets.', 'Ouvrir Buroh', 'buroh', null,
        '#0f6b57', '#2fa98b'),
       ('discord', 2, true, true, 'Discord', 'Le salon de la famille. Passez quand vous voulez.', 'Ouvrir Discord',
        'discord', null, '#4650cf', '#6d78fa'),
       ('github', 3, true, false, 'GitHub', 'Les projets des Starbreakers, code compris.', 'Ouvrir GitHub', null,
        'https://github.com/StarbreakersNet', '#24292f', '#4a535e'),
       ('youtube', 4, true, true, 'Le Zap', 'Nos vidéos, à regarder directement ici.', 'Lancer Le Zap', 'youtube', null,
        '#b0101a', '#ee3a3f'),
       ('baskul', 5, true, false, 'Baskul', 'Un seul clavier et une seule souris pour tous vos ordinateurs.',
        'Ouvrir Baskul', null, 'https://baskul.starbreakers.net', '#5532dc', '#8674ff'),
       ('metrx', 6, true, false, 'Metrx', 'Tout ce qui se passe dans votre ordinateur, en un coup d''œil.',
        'Ouvrir Metrx', null, 'https://github.com/StarbreakersNet/metrx-hardware-monitor', '#07657a', '#17a6bd'),
       ('miroar', 7, true, false, 'Miroar', 'L''écran de votre PC sur votre Mac, presque sans délai.', 'Ouvrir Miroar',
        null, 'https://miroar.starbreakers.net', '#9a19a9', '#d946ef');
