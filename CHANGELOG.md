# Changelog

What changes on the site from one version to the next, starting with the one after 4.0.0. The French version is in [`CHANGELOG.fr.md`](CHANGELOG.fr.md).

## [Unreleased]

## [5.1.0] - 2026-12-31

### Added

- Starbreakers announcements at the top of the home page. Once closed, an announcement does not come back
- The Starbreakers event calendar, at `/evenements`: date and time where you are, game, place and seats left. With an account, sign up in one click, join a waiting list when it is full, and add it to your calendar
- The Starbreakers gallery, at `/galerie`: screenshots and clips, to filter by game and view full size
- Members can send their screenshots and their YouTube or Twitch clips to the gallery, and follow their review
- Tournaments in the calendar: create a team and invite friends with a link, or sign up for one-on-one
- The bracket and scores of each tournament on its page, and all tournaments with their winners at `/tournois`
- The brand guide, at `/charte`, now shows how each part of the Starbreakers logo appears, waits, reacts and leaves, and the 45 animations made from it for the site, Discord, videos and streams

### Changed

- The maintenance page can now say why the site is closed and when it will be back
- The site now opens with the Starbreakers logo: it draws itself, then its star splits the screen in two. Reloading the page skips it
- On a slow connection, the logo shows up right away, and the site waits for the page to arrive before opening
- The logo comes alive across the site: it breathes on the home page, its ring says no to a wrong password and beats when something is saved, and a shooting star crosses the missing address page
- When you log in, the ring settles around a check mark while the page appears behind it
- The brand guide now uses neutral examples, which no longer depend on the games and apps of the moment
- New loading animation in buttons, twinkling stars on empty pages, and a burst of stars when you sign up for an event or a tournament
- The home carousel keeps moving when the mouse is over it

### Fixed

- The site opens even when your account does not respond: you stay logged in, and it loads as soon as possible
- In Safari, the header now slides into place when you go to Buroh, instead of jumping

## [5.0.0] - 2026-12-29

### Added

- Every Starbreakers app on the home page: scroll the menu over the carousel, row by row, to see the rest. Baskul, Metrx and Miroar join the menu
- The Starbreakers brand guide, at `/charte` and linked from the About window: logo files to download, colors, typography, buttons, components and motion

### Changed

- All icons on the site are redrawn in one consistent style
- New site colours, burgundy and yellow, in the dark theme and in the light one, and a new typeface, Figtree
- Buttons, fields, panels and messages redrawn: larger, easier to read and easier to reach with a finger
- New Starbreakers logo, on the home page, in the browser tab and on the home screen of phones
- The glass of the header, the app menu and the Buroh widgets now follows the theme: it lightens what is behind it in the light theme, and darkens it in the dark one. Its edge catches the light at the top and bottom
- New header and profile menu, and new pages for a missing address and for maintenance
- The app menu on the home page now has large tiles that follow the mouse, and small icons on phones. Each app has its own icon and colours there
- The home carousel is redrawn: games now fill the whole screen, each with its own colour, and aiming at an app in the menu shows what it does. Move it by dragging it with the mouse or a finger, with the arrow keys or with the lines at the top
- Logging in, signing up and forgotten passwords now open full screen, with clear steps, instead of stacked windows
- The account page is redrawn, with your username in a large card on phones, and a bar offers to save or cancel as soon as something changes
- Buroh has a new look: clear glass widgets, yellow accents, links as large tiles, and a green background by default. If you already chose a background, it stays
- Buroh: the widget gallery opens with an "Ajouter un widget" button, so it no longer covers the widgets being moved. Tablets use the two-column layout
- Discord and Le Zap open in a full panel, with the ring turning while they load. The legal page is easier to read, and account emails carry the new brand
- The Join button on the home page opens the new Discord invitation

### Fixed

- After logging out, your Buroh no longer stays in the browser, nor passes to the next account created on it. It comes back when you log in again
- When an account is deleted from another device, the other devices are properly logged out, with a message
- A confirmation link that has expired or was already used now says so, and offers a new one
- After signing up, the message now says what to do when the address already has an account, instead of only announcing a confirmation email
- Changing your username and your email at the same time now changes both
- Going from one page to another no longer makes the page jump while it fades out
- Buroh: the background behind the widgets is now a smooth blur, without visible blocks, on videos and animated wallpapers as well as on photos
- Buroh: on an animated GIF, the widgets no longer keep the colours of its first image. With "Reduce motion", the GIF stays still
- Buroh: when the widgets are taller than the screen, the toolbar now stays at the bottom while scrolling, instead of moving up over them
- On phones, the home carousel and the Buroh wallpaper now fade into the Starbreakers' burgundy at the top and bottom, instead of stopping short against Safari's bars. Discord, Le Zap, the account page, the brand guidelines and the legal page keep the theme's colour over the whole height of the screen
- Safari on iPhone: the apps of the home page now pass behind the bottom bar

## [4.1.0] - 2026-12-24

### Added

- Buroh, a personal home page made of widgets: Clock, Note, Links, Weather, Countdown and Calendar. Widgets can be added, moved, resized and set up with the mouse or a finger, with a separate layout on phones
- Buroh wallpapers: built-in ones, three of them animated (Aurora, Starry Night and Waves), videos, Unsplash photos with your own access key, an image or a video from its address, or a file from your computer, which stays in the browser
- Buroh is saved to the account of signed-in members, and in the browser for visitors
- "My location" in the Weather widget: your location is only requested when you click, and rounded to about 1 km

### Removed

- The Bonjourr page, replaced by Buroh

### Security

- The confirmation link sent by email no longer leaves the session in the page address, where copying it gave access to the account
- Signing up with an address that is already registered no longer reveals that an account exists
