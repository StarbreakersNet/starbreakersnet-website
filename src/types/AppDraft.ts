/** Une app en cours de modification */
export interface AppDraft {
  published: boolean;
  name: string;
  description: string;
  actionLabel: string;
  target: "page" | "link";
  routeName: string | null;
  externalLink: string;
  color: string;
  highlight: string;
  icon: string | null;
}
