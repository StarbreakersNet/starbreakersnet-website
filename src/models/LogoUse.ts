import { IconCheck, IconMail, IconUser, IconX } from "@tabler/icons-vue";
import type { LogoAnimation } from "@/types/LogoMotion";
import {
  FAST_TURN,
  iconArrives,
  iconLeaves,
  logoArrives,
  logoBeats,
  logoChases,
  logoLeaves,
  logoWaits,
  raysArrive,
  raysLeave,
  ringArrives,
  ringBeats,
  ringHalfTurns,
  ringLeaves,
  ringRefuses,
  ringTurns,
  SLOW_TURN,
  starArrives,
  starBeats,
  starLeaves,
} from "@/utils/logoGestures";
import { drawGroup, drawIcon, drawLogo, drawRing, drawStar } from "@/utils/logoScene";
import {
  drawBravo,
  drawClickBurst,
  drawCountdown,
  drawCounter,
  drawDuo,
  drawEndScreen,
  drawFavorite,
  drawFileUpload,
  drawHoveredButton,
  drawImageUpload,
  drawLive,
  drawLoadingButton,
  drawMatch,
  drawMeteors,
  drawNotFound,
  drawNotification,
  drawOpening,
  drawPullToRefresh,
  drawSceneChange,
  drawShortIntro,
  drawSky,
  drawStreamAlert,
  drawStreamEnd,
  drawStreamStart,
  drawSubscribe,
  drawTwinkle,
  drawVictory,
  drawVideoChapter,
  drawVideoIntro,
  drawWelcomeSticker,
} from "@/utils/logoScreens";

interface LogoUse {
  title: string;
  /** Où elle sert, à lire après "Pour" */
  usage: string;
  description: string;
  animation: LogoAnimation;
  /** Un écran entier, montré deux fois plus large */
  isWide?: boolean;
  isOnSite?: boolean;
}

interface LogoUseGroup {
  title: string;
  description: string;
  animations: LogoUse[];
}

const VIEW_BOXES = {
  icon: "-512 -512 1024 1024",
  medium: "-640 -640 1280 1280",
  portrait: "-540 -960 1080 1920",
  screen: "-960 -540 1920 1080",
  small: "-540 -540 1080 1080",
};

/** Une animation par usage, montée avec les gestes de `LogoGesture` */
export const LOGO_USES: LogoUseGroup[] = [
  {
    title: "Arriver",
    description: "Quelque chose apparaît pour la première fois.",
    animations: [
      {
        title: "Ouverture du site",
        usage: "chaque ouverture du site",
        description:
          "Le logo arrive, l'anneau s'efface, et l'étoile se ferme en un trait qui ouvre l'écran.",
        isWide: true,
        isOnSite: true,
        animation: {
          scene: drawOpening(),
          duration: 2.65,
          hold: 1.1,
          viewBox: VIEW_BOXES.screen,
        },
      },
      {
        title: "Le logo arrive",
        usage: "un grand logo : accueil, page de présentation",
        description:
          "Les deux petites étoiles tracent l'anneau, la grande s'ouvre d'un trait et l'étoile arrière se déploie en tournant.",
        animation: {
          scene: drawLogo(logoArrives()),
          duration: 1.7,
          hold: 1.1,
        },
      },
      {
        title: "L'anneau arrive",
        usage: "la page introuvable, la connexion",
        description:
          "Deux petites étoiles éclosent en plein mouvement, tracent l'anneau, puis brillent une fois.",
        isOnSite: true,
        animation: {
          scene: drawRing(ringArrives()),
          duration: 1.7,
          hold: 1.1,
          viewBox: VIEW_BOXES.small,
        },
      },
      {
        title: "Une petite icône arrive",
        usage: "une puce, une pastille",
        description: "Un trait de lumière se lève, puis s'ouvre en étoile.",
        animation: {
          scene: drawStar({ tracks: starArrives() }),
          duration: 1.1,
          hold: 1.1,
        },
      },
    ],
  },
  {
    title: "Rester à l'écran",
    description: "Rien ne se passe, mais l'écran reste vivant.",
    animations: [
      {
        title: "Logo affiché longtemps",
        usage: "un grand logo qui ne bouge pas de place",
        description:
          "L'anneau tourne très lentement, l'étoile arrière s'allonge et se retire tout doucement, et les petites étoiles brillent deux fois par tour.",
        isOnSite: true,
        animation: {
          scene: drawLogo(logoWaits()),
          duration: SLOW_TURN,
        },
      },
      {
        title: "Écran ou liste vide",
        usage: "une page qui n'a encore rien à montrer",
        description: "La grande étoile respire, les deux petites brillent chacune à leur tour.",
        isOnSite: true,
        animation: {
          scene: drawTwinkle(),
          duration: 8,
          viewBox: VIEW_BOXES.medium,
        },
      },
      {
        title: "Page introuvable",
        usage: "la 404",
        description:
          "L'anneau tourne lentement, et une étoile file dans un coin de temps en temps.",
        isWide: true,
        isOnSite: true,
        animation: {
          scene: drawNotFound(),
          duration: SLOW_TURN,
          viewBox: VIEW_BOXES.screen,
        },
      },
      {
        title: "Bannière",
        usage: "le fond d'une annonce, d'une page d'événement",
        description:
          "Quatre étoiles filantes se relaient. Chaque traînée s'éteint avec son étoile.",
        isWide: true,
        animation: {
          scene: drawMeteors(),
          duration: 7,
          poster: 1.4,
          viewBox: VIEW_BOXES.screen,
        },
      },
      {
        title: "Fond animé",
        usage: "Buroh, un écran de soirée, l'arrière d'une vidéo",
        description: "Des petites étoiles brillent chacune à leur tour, deux filantes passent.",
        isWide: true,
        animation: {
          scene: drawSky(),
          duration: 12,
          viewBox: VIEW_BOXES.screen,
        },
      },
    ],
  },
  {
    title: "Faire attendre",
    description: "Le site travaille, on patiente.",
    animations: [
      {
        title: "Chargement",
        usage: "une app qui s'ouvre, la connexion, le compte",
        description: "Un tour toutes les 1,3 s.",
        isOnSite: true,
        animation: {
          scene: drawRing(ringTurns()),
          duration: FAST_TURN,
          viewBox: VIEW_BOXES.small,
        },
      },
      {
        title: "Chargement en petit",
        usage: "moins de 120 px, où l'anneau ne se lit plus",
        description:
          "Deux petites étoiles tournent, et celle du milieu s'étire vers elles à leur passage.",
        isOnSite: true,
        animation: {
          scene: drawDuo(),
          duration: FAST_TURN,
        },
      },
      {
        title: "Bouton pendant l'envoi",
        usage: "un formulaire qu'on vient de valider",
        description: "Le chargement en petit, dans le bouton. Le texte ne bouge pas.",
        isWide: true,
        isOnSite: true,
        animation: {
          scene: drawLoadingButton(),
          duration: FAST_TURN,
          viewBox: VIEW_BOXES.screen,
        },
      },
      {
        title: "Fichier en cours",
        usage: "un envoi ou un téléchargement dont on connaît l'avancée",
        description:
          "L'anneau se trace avec l'avancée. À 100 %, il bat, la coche remplace la flèche et six étoiles partent.",
        animation: {
          scene: drawFileUpload(),
          duration: 4,
          hold: 1.1,
          viewBox: VIEW_BOXES.small,
        },
      },
      {
        title: "Envoi d'une image",
        usage: "une capture pour la galerie, un avatar",
        description: "L'image se dévoile pendant l'envoi, puis une petite étoile confirme.",
        animation: {
          scene: drawImageUpload(),
          duration: 3.8,
          hold: 1.1,
          viewBox: VIEW_BOXES.small,
        },
      },
    ],
  },
  {
    title: "Répondre à un geste",
    description: "On survole ou on clique, ça répond tout de suite.",
    animations: [
      {
        title: "Survol du logo",
        usage: "un logo cliquable",
        description: "L'étoile se ramasse et rebondit, l'étoile arrière jaillit, l'anneau suit.",
        animation: {
          scene: drawLogo(logoBeats()),
          duration: 0.9,
          lead: 0.5,
          hold: 1.1,
        },
      },
      {
        title: "Clic qui compte",
        usage: "une réaction, une inscription à un événement",
        description: "Six étoiles partent d'un bouton ou d'une réaction.",
        isOnSite: true,
        animation: {
          scene: drawClickBurst(),
          duration: 1.05,
          lead: 0.4,
          hold: 1.1,
          viewBox: VIEW_BOXES.medium,
        },
      },
      {
        title: "Survol du bouton principal",
        usage: '"Rejoindre" et les boutons du même rang',
        description: "Au survol, l'étoile du bouton pivote sur son axe.",
        isWide: true,
        animation: {
          scene: drawHoveredButton(),
          duration: 0.9,
          lead: 0.8,
          hold: 1,
          viewBox: VIEW_BOXES.screen,
        },
      },
      {
        title: "Ajouter aux favoris",
        usage: "une app, une capture, un événement",
        description: "Le cœur vide se remplit depuis son centre et lâche quelques éclats.",
        animation: {
          scene: drawFavorite(),
          duration: 1.2,
          lead: 0.7,
          hold: 1.1,
          viewBox: VIEW_BOXES.medium,
        },
      },
      {
        title: "Tirer pour actualiser",
        usage: "une liste sur téléphone",
        description:
          "Une petite étoile s'ouvre pendant qu'on tire. Lâchée, elle devient le chargement en petit, puis se referme en un trait.",
        animation: {
          scene: drawPullToRefresh(),
          duration: 4.4,
          hold: 0.8,
        },
      },
    ],
  },
  {
    title: "Donner une nouvelle",
    description: "Le site annonce un résultat ou un événement.",
    animations: [
      {
        title: "Action réussie",
        usage: "un envoi terminé, une connexion",
        description: "L'anneau fait un demi-tour et bat, la coche se pose.",
        isOnSite: true,
        animation: {
          scene: drawGroup([
            drawRing({ ring: { ...ringHalfTurns().ring, ...ringBeats(0.4).ring } }),
            drawIcon(IconCheck, { tracks: iconArrives(0.4) }),
          ]),
          duration: 1.3,
          lead: 0.2,
          hold: 1.1,
          viewBox: VIEW_BOXES.small,
        },
      },
      {
        title: "Action refusée",
        usage: "un mauvais mot de passe, un envoi raté",
        description: "L'anneau fait non de la tête et revient à sa place.",
        isOnSite: true,
        animation: {
          scene: drawGroup([drawRing(ringRefuses()), drawIcon(IconX, { tracks: iconArrives() })]),
          duration: 1.1,
          lead: 0.2,
          hold: 1.1,
          viewBox: VIEW_BOXES.small,
        },
      },
      {
        title: "En direct",
        usage: "un membre en stream, un appel",
        description: "L'anneau bat et une onde en part.",
        animation: {
          scene: drawLive(),
          duration: 2,
          viewBox: VIEW_BOXES.small,
        },
      },
      {
        title: "Nouvelle notification",
        usage: "un avatar, une icône d'app",
        description: "Une petite étoile éclot, fait le tour de l'avatar et bat en se posant.",
        animation: {
          scene: drawNotification(),
          duration: 1.8,
          hold: 1.1,
          viewBox: VIEW_BOXES.medium,
        },
      },
      {
        title: "Badge avec un nombre",
        usage: "les notifications non lues, une app du menu",
        description:
          "Le nombre roule vers le haut et le badge rebondit à chaque nouvelle notification.",
        animation: {
          scene: drawCounter(),
          duration: 3,
          hold: 1.1,
          viewBox: VIEW_BOXES.medium,
        },
      },
    ],
  },
  {
    title: "Passer d'une chose à l'autre",
    description: "Le contenu ou la taille change sous nos yeux.",
    animations: [
      {
        title: "Changement de contenu",
        usage: "les étapes de la connexion",
        description: "L'anneau fait un demi-tour quand ce qu'il entoure change.",
        isOnSite: true,
        animation: {
          scene: drawGroup([
            drawRing(ringHalfTurns()),
            drawIcon(IconUser, { tracks: iconLeaves(0.05) }),
            drawIcon(IconMail, { tracks: iconArrives(0.3) }),
          ]),
          duration: 1.3,
          lead: 0.5,
          hold: 1.1,
          viewBox: VIEW_BOXES.small,
        },
      },
      {
        title: "Le logo rétrécit",
        usage: "un en-tête qui se réduit, un logo qui passe en petit",
        description:
          "L'étoile arrière rentre, l'anneau efface son tracé, et l'étoile bat une fois, seule.",
        animation: {
          scene: drawLogo({ ...ringLeaves(0, 0.8), rays: raysLeave(0, 0.8), star: starBeats(0.5) }),
          duration: 1.2,
          lead: 0.8,
          hold: 1.1,
        },
      },
      {
        title: "Le logo reprend sa taille",
        usage: "le retour au grand format",
        description:
          "L'étoile bat, l'anneau se trace autour d'elle, l'étoile arrière se déploie en tournant.",
        animation: {
          scene: drawLogo({
            ...ringArrives(0.1, 0.8),
            rays: raysArrive(0.45, 0.8),
            star: starBeats(),
          }),
          duration: 1.5,
          lead: 0.8,
          hold: 1.1,
        },
      },
    ],
  },
  {
    title: "Partir",
    description: "Quelque chose quitte l'écran.",
    animations: [
      {
        title: "Le logo s'en va",
        usage: "un contenu prêt qui prend sa place",
        description:
          "L'étoile arrière rentre en tournant, l'anneau efface son tracé, et l'étoile se ferme en un trait.",
        animation: {
          scene: drawLogo(logoLeaves()),
          duration: 1.35,
          lead: 0.8,
          hold: 1.1,
          poster: 0,
        },
      },
      {
        title: "L'anneau s'en va",
        usage: "la fin d'un chargement",
        description:
          "Les deux petites étoiles repartent et effacent leur tracé derrière elles, puis s'éteignent.",
        isOnSite: true,
        animation: {
          scene: drawRing(ringLeaves()),
          duration: 1.05,
          lead: 0.8,
          hold: 1.1,
          poster: 0,
          viewBox: VIEW_BOXES.small,
        },
      },
      {
        title: "Une petite icône s'en va",
        usage: "une pastille lue, une puce retirée",
        description: "L'étoile se ferme en un trait qui s'éteint, comme celle du logo.",
        animation: {
          scene: drawStar({ tracks: starLeaves() }),
          duration: 0.8,
          lead: 0.8,
          hold: 1.1,
          poster: 0,
        },
      },
    ],
  },
  {
    title: "Tournois et événements",
    description: "Les temps forts de la communauté, sur le site comme en stream.",
    animations: [
      {
        title: "Compte à rebours",
        usage: "le début d'un événement, d'un match, d'un stream",
        description: "L'anneau s'efface en trois secondes, l'étoile s'ouvre : c'est parti.",
        animation: {
          scene: drawCountdown(),
          duration: 4.15,
          lead: 0.3,
          hold: 1.1,
          viewBox: VIEW_BOXES.small,
        },
      },
      {
        title: "Victoire",
        usage: "la fin d'un tournoi, un objectif atteint",
        description:
          "L'anneau se trace, le trophée se pose, tout bat ensemble et deux couronnes d'étoiles éclatent.",
        animation: {
          scene: drawVictory(),
          duration: 2.1,
          hold: 1.4,
          viewBox: VIEW_BOXES.small,
        },
      },
      {
        title: "Affiche d'un match",
        usage: "l'annonce d'une rencontre",
        description:
          "Les deux équipes arrivent, chaque anneau se trace, et l'étoile s'ouvre entre elles.",
        isWide: true,
        animation: {
          scene: drawMatch(),
          duration: 2,
          hold: 1.4,
          viewBox: VIEW_BOXES.screen,
        },
      },
    ],
  },
  {
    title: "Serveur Discord",
    description: "L'icône du serveur, et de quoi réagir dans les salons.",
    animations: [
      {
        title: "Icône du serveur",
        usage: "la liste des serveurs",
        description:
          "Les petites étoiles filent, ralentissent et repartent sans jamais s'arrêter. La grande se ramasse puis gonfle, l'étoile arrière rentre et ressort en tournant.",
        animation: {
          scene: drawLogo(logoChases(), { scale: 0.8 }),
          duration: 3,
          viewBox: VIEW_BOXES.icon,
        },
      },
      {
        title: 'Emoji "bravo"',
        usage: "une réaction à un message",
        description: "L'étoile prend son élan, saute en faisant un demi-tour et retombe en éclats.",
        animation: {
          scene: drawBravo(),
          duration: 1.8,
          viewBox: VIEW_BOXES.icon,
        },
      },
      {
        title: "Autocollant de bienvenue",
        usage: "l'arrivée d'un membre",
        description: "Le logo se balance pour saluer, l'anneau fait un demi-tour, le mot bat.",
        animation: {
          scene: drawWelcomeSticker(),
          duration: 2.8,
          viewBox: VIEW_BOXES.icon,
        },
      },
    ],
  },
  {
    title: "Vidéo YouTube",
    description: "L'habillage d'une vidéo montée.",
    animations: [
      {
        title: "Début de vidéo",
        usage: "l'intro",
        description: "Les étoiles tracent l'anneau, puis le nom sort de derrière.",
        isWide: true,
        animation: {
          scene: drawVideoIntro(),
          duration: 2.1,
          hold: 1.4,
          viewBox: VIEW_BOXES.screen,
        },
      },
      {
        title: "Fin de vidéo",
        usage: "les dernières secondes, avec deux vidéos proposées",
        description:
          "L'anneau se trace autour de la photo de la chaîne, deux places attendent les vidéos.",
        isWide: true,
        animation: {
          scene: drawEndScreen(),
          duration: 1.75,
          hold: 1.6,
          viewBox: VIEW_BOXES.screen,
        },
      },
      {
        title: "Titre de chapitre",
        usage: "le passage d'une partie à l'autre",
        description:
          "L'étoile s'ouvre, le titre sort de derrière, puis tout se referme en un trait.",
        isWide: true,
        animation: {
          scene: drawVideoChapter(),
          duration: 4,
          hold: 0.5,
          poster: 2,
          viewBox: VIEW_BOXES.screen,
        },
      },
      {
        title: "Rappel d'abonnement",
        usage: "quelques secondes par-dessus la vidéo",
        description: 'Le bouton monte, le clic lâche des étoiles, "S\'abonner" devient "Abonné".',
        isWide: true,
        animation: {
          scene: drawSubscribe(),
          duration: 4,
          hold: 0.5,
          poster: 3,
          viewBox: VIEW_BOXES.screen,
        },
      },
      {
        title: "Début de Short",
        usage: "les vidéos verticales",
        description: "La même intro, debout : le logo se trace, le nom sort dessous.",
        animation: {
          scene: drawShortIntro(),
          duration: 2.1,
          hold: 1.4,
          viewBox: VIEW_BOXES.portrait,
        },
      },
    ],
  },
  {
    title: "Stream",
    description: "L'habillage d'un direct.",
    animations: [
      {
        title: "Avant le stream",
        usage: "les minutes d'attente",
        description: "Le logo en attente, tel quel, au-dessus du message.",
        isWide: true,
        animation: {
          scene: drawStreamStart(),
          duration: SLOW_TURN,
          viewBox: VIEW_BOXES.screen,
        },
      },
      {
        title: "Changement de scène",
        usage: "du jeu à la caméra, et retour",
        description:
          "L'anneau traverse l'écran comme une loupe et laisse la scène suivante derrière lui.",
        isWide: true,
        animation: {
          scene: drawSceneChange(),
          duration: 1.8,
          hold: 1.1,
          poster: 0.8,
          viewBox: VIEW_BOXES.screen,
        },
      },
      {
        title: "Nouveau membre ou abonné",
        usage: "une alerte par-dessus le jeu",
        description: "La carte monte, l'anneau se trace autour de l'avatar, les étoiles éclatent.",
        isWide: true,
        animation: {
          scene: drawStreamAlert(),
          duration: 3.5,
          hold: 0.6,
          poster: 2.4,
          viewBox: VIEW_BOXES.screen,
        },
      },
      {
        title: "Fin du stream",
        usage: "les remerciements",
        description: "Le logo en attente, avec des étoiles filantes derrière.",
        isWide: true,
        animation: {
          scene: drawStreamEnd(),
          duration: SLOW_TURN,
          viewBox: VIEW_BOXES.screen,
        },
      },
    ],
  },
];
