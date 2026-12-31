# Journal des modifications

La traduction française de [`CHANGELOG.md`](CHANGELOG.md), ligne pour ligne.

## [Unreleased]

## [5.1.0] - 2026-12-31

### Nouveautés

- Les annonces des Starbreakers en haut de l'accueil. Une annonce fermée ne revient pas
- L'agenda des événements des Starbreakers, sur `/evenements` : date et heure de chez vous, jeu, lieu et places restantes. Avec un compte, inscription en un clic, liste d'attente quand c'est complet, et ajout à votre agenda
- La galerie des Starbreakers, sur `/galerie` : captures et clips, à filtrer par jeu et à voir en grand
- Les membres envoient leurs captures et leurs clips YouTube ou Twitch à la galerie, et suivent leur validation
- Des tournois dans l'agenda : créer une équipe et y inviter ses amis par un lien, ou s'inscrire en 1 contre 1
- L'arbre et les scores de chaque tournoi sur sa page, et tous les tournois avec leurs vainqueurs sur `/tournois`
- La charte graphique, sur `/charte`, montre comment chaque morceau du logo des Starbreakers apparaît, attend, réagit et disparaît, et les 45 animations qui en sont faites pour le site, Discord, les vidéos et les streams

### Changements

- La page de maintenance peut expliquer pourquoi le site est fermé et quand il revient
- Le site s'ouvre avec le logo des Starbreakers : il se trace, puis son étoile ouvre l'écran en deux. Recharger la page ne le rejoue pas
- Sur une connexion lente, le logo s'affiche dès les premiers instants, et le site attend que la page soit arrivée pour s'ouvrir
- Le logo s'anime dans tout le site : il respire sur l'accueil, son anneau fait non à un mauvais mot de passe et bat quand c'est enregistré, et une étoile filante traverse la page introuvable
- Connexion réussie : l'anneau se referme sur une coche pendant que la page s'affiche derrière
- La charte graphique prend des exemples neutres, qui ne dépendent plus des jeux et des apps du moment
- Nouveau chargement dans les boutons, des étoiles qui scintillent sur les pages vides, et une gerbe d'étoiles quand vous vous inscrivez à un événement ou à un tournoi
- Le carrousel de l'accueil continue de défiler quand la souris est dessus

### Corrections

- Le site s'ouvre même si votre compte ne répond pas : vous restez connecté, et il se charge dès que possible
- Dans Safari, l'en-tête glisse vers sa place quand vous allez sur Buroh, au lieu de sauter

## [5.0.0] - 2026-12-29

### Nouveautés

- Toutes les apps des Starbreakers sur l'accueil : faites défiler le menu, ligne par ligne, par-dessus le carrousel pour voir les suivantes. Baskul, Metrx et Miroar rejoignent le menu
- La charte graphique des Starbreakers, sur `/charte` et depuis la fenêtre À propos : logos à télécharger, couleurs, typographie, boutons, composants et animations

### Changements

- Toutes les icônes du site sont redessinées dans un même style
- Nouvelles couleurs du site, bordeaux et jaune, dans le thème sombre comme dans le clair, et nouvelle police, Figtree
- Boutons, champs, fenêtres et messages redessinés : plus grands, plus lisibles, et plus faciles à atteindre au doigt
- Nouveau logo des Starbreakers, sur l'accueil, dans l'onglet du navigateur et sur l'écran d'accueil des téléphones
- Le verre de l'en-tête, du menu d'apps et des widgets de Buroh suit maintenant le thème : il éclaircit ce qu'il y a derrière en thème clair, et l'assombrit en thème sombre. Son bord accroche la lumière en haut et en bas
- Nouvel en-tête et nouveau menu du profil, et nouvelles pages pour une adresse introuvable et pour la maintenance
- Le menu d'apps de l'accueil a maintenant de grandes tuiles qui suivent la souris, et de petites icônes sur téléphone. Chaque app y a sa propre icône et ses couleurs
- Le carrousel de l'accueil est redessiné : les jeux occupent tout l'écran, chacun avec sa couleur, et viser une app dans le menu montre à quoi elle sert. Il se parcourt en le faisant glisser à la souris ou au doigt, au clavier ou avec les traits du haut
- La connexion, l'inscription et l'oubli du mot de passe s'ouvrent en plein écran, étape par étape, au lieu de fenêtres empilées
- La page du compte est redessinée, avec votre pseudo dans une grande carte sur téléphone, et une barre propose d'enregistrer ou d'annuler dès qu'un champ change
- Buroh change de look : widgets en verre clair, touches de jaune, liens en grandes tuiles et fond vert par défaut. Le fond déjà choisi est conservé
- Buroh : la galerie de widgets s'ouvre avec le bouton "Ajouter un widget" et ne couvre plus les widgets à déplacer. Sur tablette, la page reprend la disposition du téléphone
- Discord et Le Zap s'ouvrent dans un grand panneau, avec l'anneau qui tourne pendant le chargement. La page des mentions légales est plus lisible, et les mails du compte prennent la nouvelle identité
- Le bouton Rejoindre de l'accueil mène à la nouvelle invitation Discord

### Corrections

- Après une déconnexion, votre Buroh ne reste plus dans le navigateur et ne passe plus au compte suivant créé dessus. Il revient quand vous vous reconnectez
- Quand un compte est supprimé depuis un autre appareil, les autres sont bien déconnectés, avec un message
- Un lien de confirmation expiré ou déjà utilisé l'explique maintenant, et propose d'en recevoir un nouveau
- Après une inscription, le message dit maintenant quoi faire si l'adresse a déjà un compte, au lieu d'annoncer seulement un mail de confirmation
- Changer son pseudo et son email en même temps modifie bien les deux
- Passer d'une page à l'autre ne fait plus sauter la page pendant qu'elle disparaît
- Buroh : le fond derrière les widgets est maintenant un flou doux, sans blocs visibles, sur une vidéo ou un fond animé comme sur une photo
- Buroh : sur un GIF animé, les widgets ne gardent plus les couleurs de sa première image. Avec "Réduire les animations", le GIF reste fixe
- Buroh : quand les widgets dépassent de l'écran, la barre d'outils reste en bas pendant le défilement, au lieu de remonter par-dessus
- Sur téléphone, le carrousel de l'accueil et le fond d'écran de Buroh se fondent dans le bordeaux des Starbreakers en haut et en bas, au lieu de s'arrêter net contre les barres de Safari. Discord, Le Zap, le compte, la charte et les mentions légales gardent la couleur du thème sur toute la hauteur de l'écran
- Safari sur iPhone : les apps de l'accueil passent derrière la barre du bas

## [4.1.0] - 2026-12-24

### Nouveautés

- Buroh, une page d'accueil personnelle à widgets : Horloge, Note, Liens, Météo, Compte à rebours et Calendrier. Les widgets s'ajoutent, se déplacent, changent de taille et se règlent à la souris ou au doigt, avec une disposition propre au téléphone
- Fond d'écran de Buroh : fonds maison, dont trois animés (Aurore, Nuit étoilée et Vagues), vidéos, photos Unsplash avec votre propre clé d'accès, image ou vidéo par son adresse, ou fichier de l'ordinateur, qui reste dans le navigateur
- Buroh est enregistré sur le compte des membres connectés, et dans le navigateur pour les visiteurs
- "Ma position" dans le widget Météo : la position n'est demandée qu'au clic, et arrondie à environ 1 km

### Retiré

- La page Bonjourr, remplacée par Buroh

### Sécurité

- Le lien de confirmation reçu par email ne laisse plus la session dans l'adresse de la page : la copier donnait accès au compte
- S'inscrire avec une adresse déjà utilisée ne révèle plus qu'un compte existe
