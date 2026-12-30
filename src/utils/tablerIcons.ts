import filledUrl from "@tabler/icons/tabler-nodes-filled.json?url";
import outlineUrl from "@tabler/icons/tabler-nodes-outline.json?url";
import type { IconDrawing, IconPath } from "@/types/IconDrawing";

type IconNodes = Record<string, [tag: "path", path: IconPath][]>;

const MAX_RESULTS = 40;

let catalog: Promise<IconDrawing[]> | undefined;

async function fetchNodes(url: string): Promise<IconNodes> {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Icônes Tabler : ${response.status}`);
  }

  return response.json();
}

function toDrawings(nodes: IconNodes, filled: boolean): IconDrawing[] {
  return Object.entries(nodes).map(([name, paths]) => ({
    name: filled ? `${name}-filled` : name,
    filled,
    paths: paths.map(([, path]) => path),
  }));
}

async function loadCatalog() {
  const [outline, filled] = await Promise.all([fetchNodes(outlineUrl), fetchNodes(filledUrl)]);

  return [...toDrawings(outline, false), ...toDrawings(filled, true)];
}

/** Toutes les icônes Tabler, téléchargées une seule fois ; un échec n'est pas retenu */
export function loadTablerIcons(): Promise<IconDrawing[]> {
  catalog ??= loadCatalog().catch(error => {
    catalog = undefined;
    throw error;
  });

  return catalog;
}

function simplify(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function rank(name: string, query: string) {
  if (name === query) {
    return 0;
  }
  return name.startsWith(query) ? 1 : 2;
}

/** Cherche "brand-steam", "brand steam" ou "IconBrandSteam", le nom du composant Vue */
export function searchIcons(icons: IconDrawing[], search: string): IconDrawing[] {
  const query = simplify(search.trim().replace(/^Icon(?=[A-Z0-9])/, ""));

  return icons
    .filter(({ name }) => simplify(name).includes(query))
    .sort((a, b) => rank(simplify(a.name), query) - rank(simplify(b.name), query))
    .slice(0, MAX_RESULTS);
}
