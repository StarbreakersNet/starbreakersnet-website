-- Diapos du carrousel de l'accueil, modifiables depuis /admin par qui a le droit "slides".

-- Boutons d'une diapo : deux au plus, avec leur texte, leur lien et le dessin de leur icône Tabler.
-- Le lien est vérifié ici aussi : "javascript:" y exécuterait du code chez les visiteurs.
create function public.is_valid_slide_actions(value jsonb)
    returns boolean
    language sql
    immutable
    set search_path = ''
as
$$
select case
           when jsonb_typeof(value) <> 'array' then false
           when jsonb_array_length(value) > 2 then false
           else not exists (select 1
                            from jsonb_array_elements(value) as action
                            where (jsonb_typeof(action) = 'object'
                                and char_length(action ->> 'label') between 1 and 40
                                and action ->> 'link' ~* '^https?://'
                                and jsonb_typeof(action -> 'primary') = 'boolean'
                                and jsonb_typeof(action -> 'icon' -> 'name') = 'string'
                                and jsonb_typeof(action -> 'icon' -> 'paths') = 'array') is not true)
           end
$$;

create table public.slides
(
    id          uuid primary key     default gen_random_uuid(),
    position    integer     not null default 0,
    published   boolean     not null default false,
    -- Diapo des Starbreakers : logo et carte du ciel à la place des médias, jamais supprimée
    brand       boolean     not null default false,
    title       text        not null check (char_length(title) between 1 and 60),
    description text        not null default '' check (char_length(description) <= 300),
    layout      text        not null check (layout in ('banner', 'left', 'right', 'center')),
    color       text        not null check (color ~ '^#[0-9a-f]{6}$'),
    -- Fichier du site ("/games/…"), du stockage, ou d'un autre site
    video_src   text check (video_src ~ '^(https://|/)'),
    subject_src text check (subject_src ~ '^(https://|/)'),
    actions     jsonb       not null default '[]' check (public.is_valid_slide_actions(actions)),
    updated_at  timestamptz not null default now()
);

create unique index slides_brand_key on public.slides (brand) where brand;

create trigger handle_updated_at
    before update
    on public.slides
    for each row
execute procedure extensions.moddatetime(updated_at);

alter table public.slides
    enable row level security;

create policy "everyone reads published slides" on public.slides
    for select to anon, authenticated
    using (published or (select public.has_permission('slides')));

create policy "editors create slides" on public.slides
    for insert to authenticated
    with check ((select public.has_permission('slides')));

create policy "editors update slides" on public.slides
    for update to authenticated
    using ((select public.has_permission('slides')))
    with check ((select public.has_permission('slides')));

create policy "editors delete slides" on public.slides
    for delete to authenticated
    using (not brand and (select public.has_permission('slides')));

-- "brand" n'est pas dans la liste : il ne se choisit pas depuis l'API
revoke all on table public.slides from anon, authenticated;
grant select on table public.slides to anon, authenticated;
grant insert (position, published, title, description, layout, color, video_src, subject_src, actions),
    update (position, published, title, description, layout, color, video_src, subject_src, actions),
    delete on table public.slides to authenticated;

-- Nouvel ordre du carrousel, en une fois. Sans security definer : les policies s'appliquent.
create function public.reorder_slides(slide_ids uuid[])
    returns void
    language sql
    set search_path = ''
as
$$
update public.slides s
set position = ordered.position
from unnest(slide_ids) with ordinality as ordered (id, position)
where s.id = ordered.id
$$;

revoke execute on function public.reorder_slides(uuid[]) from public, anon;
grant execute on function public.reorder_slides(uuid[]) to authenticated;

-- --- Vidéos et images envoyées depuis /admin ---

-- Lecture publique par l'adresse du fichier. La taille ne peut pas dépasser FILE_SIZE_LIMIT, 50 Mo
-- (docker-compose.yml).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('slides', 'slides', true, 52428800,
        array ['image/png', 'image/jpeg', 'image/webp', 'image/avif', 'video/mp4', 'video/webm']);

create policy "editors read slide files" on storage.objects
    for select to authenticated
    using (bucket_id = 'slides' and (select public.has_permission('slides')));

create policy "editors add slide files" on storage.objects
    for insert to authenticated
    with check (bucket_id = 'slides' and (select public.has_permission('slides')));

create policy "editors delete slide files" on storage.objects
    for delete to authenticated
    using (bucket_id = 'slides' and (select public.has_permission('slides')));

-- --- Les diapos écrites jusqu'ici dans le code ---

insert into public.slides (position, published, brand, title, description, layout, color, video_src, subject_src,
                           actions)
values
    (1, true, true, 'Les Starbreakers',
     'Une grande famille ouverte à tous, surtout aux plus marrants !',
     'center', '#4c0404',
     null,
     null,
     '[{"label": "Rejoindre", "link": "https://discord.gg/aVAqbsH2Ca", "primary": true, "icon": {"name": "login-2", "filled": false, "paths": [{"d": "M9 8v-2a2 2 0 0 1 2 -2h7a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-7a2 2 0 0 1 -2 -2v-2"}, {"d": "M3 12h13l-3 -3"}, {"d": "M13 15l3 -3"}]}}]'),
    (2, true, false, 'Valorant',
     'Prouvez la supériorité de votre expérience avec style dans une compétition mondiale. Avec une seule vie par manche, vous devrez réfléchir plus vite que votre adversaire pour survivre.',
     'right', '#6f1e25',
     'https://cmsassets.rgpub.io/sanity/files/dsfx7636/news/409ab2fc369ba5e1fe50bac10c6676d7d1365a9f.mp4',
     'https://cmsassets.rgpub.io/sanity/images/dsfx7636/news/1d62a3751be9d7abfce84da8ca89be7d79f07fed-1232x1232.png',
     '[{"label": "Jouez gratuitement", "link": "https://playvalorant.com/fr-fr/platform-selection/", "primary": true, "icon": {"name": "download", "filled": false, "paths": [{"d": "M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2"}, {"d": "M7 11l5 5l5 -5"}, {"d": "M12 4l0 12"}]}},
         {"label": "En savoir plus", "link": "https://playvalorant.com/fr-fr/", "primary": false, "icon": {"name": "external-link", "filled": false, "paths": [{"d": "M12 6h-6a2 2 0 0 0 -2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-6"}, {"d": "M11 13l9 -9"}, {"d": "M15 4h5v5"}]}}]'),
    (3, true, false, 'Battlefield 2042',
     'Emmenez votre meilleure escouade et replongez dans Contrôle, un mode de combat interarmées à 24 contre 24.',
     'banner', '#243f54',
     'https://media.contentapi.ea.com/content/dam/battlefield/battlefield-2042/season-5/homepage/videos/2023/06/bf-2042-s5-mse-section-hero-video-s-xs.webm',
     null,
     '[{"label": "Acheter", "link": "https://store.steampowered.com/app/1517290/Battlefield_2042/", "primary": true, "icon": {"name": "shopping-cart", "filled": false, "paths": [{"d": "M4 19a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"}, {"d": "M15 19a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"}, {"d": "M17 17h-11v-14h-2"}, {"d": "M6 5l14 1l-1 7h-13"}]}},
         {"label": "En savoir plus", "link": "https://www.ea.com/fr-fr/games/battlefield/battlefield-2042", "primary": false, "icon": {"name": "external-link", "filled": false, "paths": [{"d": "M12 6h-6a2 2 0 0 0 -2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-6"}, {"d": "M11 13l9 -9"}, {"d": "M15 4h5v5"}]}}]'),
    (4, true, false, 'League of Legends',
     'Un jeu de stratégie en équipe, où chaque joueur incarne un champion aux pouvoirs uniques.',
     'banner', '#2a3f42',
     '/games/lol/lol_trailer.webm',
     null,
     '[{"label": "Rejoindre la faille", "link": "https://www.leagueoflegends.com/fr-fr/download/", "primary": true, "icon": {"name": "download", "filled": false, "paths": [{"d": "M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2"}, {"d": "M7 11l5 5l5 -5"}, {"d": "M12 4l0 12"}]}},
         {"label": "En savoir plus", "link": "https://leagueoflegends.com", "primary": false, "icon": {"name": "external-link", "filled": false, "paths": [{"d": "M12 6h-6a2 2 0 0 0 -2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-6"}, {"d": "M11 13l9 -9"}, {"d": "M15 4h5v5"}]}}]'),
    (5, true, false, 'GTA Online',
     'Un jeu d''action-aventure en monde ouvert, fondez votre empire criminel et devenez le plus grand entrepreneur de Los Santos.',
     'left', '#4a3929',
     '/games/gta/gtav_trailer.webm',
     '/games/gta/gta_characters.png',
     '[{"label": "Acheter", "link": "https://store.steampowered.com/app/271590/Grand_Theft_Auto_V/", "primary": true, "icon": {"name": "shopping-cart", "filled": false, "paths": [{"d": "M4 19a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"}, {"d": "M15 19a2 2 0 1 0 4 0a2 2 0 1 0 -4 0"}, {"d": "M17 17h-11v-14h-2"}, {"d": "M6 5l14 1l-1 7h-13"}]}},
         {"label": "En savoir plus", "link": "https://www.rockstargames.com/V/", "primary": false, "icon": {"name": "external-link", "filled": false, "paths": [{"d": "M12 6h-6a2 2 0 0 0 -2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-6"}, {"d": "M11 13l9 -9"}, {"d": "M15 4h5v5"}]}}]');
