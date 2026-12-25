import {
  type Icon,
  IconBrandDiscordFilled,
  IconBrandGithubFilled,
  IconBrandYoutubeFilled,
  IconLayoutGridFilled,
} from "@tabler/icons-vue";

export interface MenuItem {
  routeName?: string;
  externalLink?: string;
  label: string;
  icon?: Icon;
  color?: string;
  textColor?: string;
}

export const MENU_ITEMS: MenuItem[] = [
  {
    routeName: "buroh",
    label: "Buroh",
    icon: IconLayoutGridFilled,
    color: "rgb(100, 221, 187)",
    textColor: "rgb(255, 255, 255)",
  },
  {
    routeName: "discord",
    label: "Discord",
    icon: IconBrandDiscordFilled,
    color: "rgb(88, 101, 242)",
    textColor: "rgb(255, 255, 255)",
  },
  {
    externalLink: "https://github.com/StarbreakersNet",
    label: "GitHub",
    icon: IconBrandGithubFilled,
    color: "rgb(36, 41, 47)",
    textColor: "rgb(255, 255, 255)",
  },
  {
    routeName: "youtube",
    label: "Le Zap",
    icon: IconBrandYoutubeFilled,
    color: "rgb(255, 0, 0)",
    textColor: "rgb(255, 255, 255)",
  },
];
