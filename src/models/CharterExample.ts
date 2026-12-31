import type { AppItem } from "@/models/AppItem";
import { getTileHighlight } from "@/utils/slideColors";

export const EXAMPLE_COLOR = "#2456a6";

const EXAMPLE_ICON =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">' +
  '<g id="level-1"><circle cx="32" cy="32" r="24" fill="none" stroke="#fff" stroke-width="3"/></g>' +
  '<g id="level-2"><path fill="#fff" fill-opacity="0.45" d="M32 14 50 32 32 50 14 32Z"/></g>' +
  '<g id="level-3"><circle cx="32" cy="32" r="8" fill="#fff"/></g>' +
  "</svg>";

export const EXAMPLE_APPS: AppItem[] = [
  EXAMPLE_COLOR,
  "#0f6b6b",
  "#6a3fb0",
  "#a34a12",
  "#4a5a70",
].map((color, index) => ({
  id: `example-${index + 1}`,
  name: `App ${index + 1}`,
  description: "",
  actionLabel: "",
  routeName: null,
  externalLink: null,
  color,
  highlight: getTileHighlight(color),
  icon: EXAMPLE_ICON,
}));

export const EXAMPLE_APP = EXAMPLE_APPS[0]!;
