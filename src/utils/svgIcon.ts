import type { SvgIcon, SvgNode } from "@/types/SvgIcon";

// Seuls ces éléments et ces attributs sont affichés : un SVG peut aussi contenir des scripts, des
// gestionnaires d'événement et des adresses à charger
const TAGS = ["g", "path", "rect", "circle", "ellipse", "line", "polyline", "polygon"];
const ATTRIBUTES = [
  ..."d points transform x y width height rx ry cx cy r x1 y1 x2 y2".split(" "),
  ..."fill fill-rule fill-opacity opacity".split(" "),
  ..."stroke stroke-width stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity".split(
    " "
  ),
  ..."stroke-dasharray stroke-dashoffset".split(" "),
];
const LEVELS = ["level-1", "level-2", "level-3"];

const cache = new Map<string, SvgIcon | null>();

function readAttributes(element: Element) {
  const attributes = Object.fromEntries(
    ATTRIBUTES.map(name => [name, element.getAttribute(name)]).filter(([, value]) => value !== null)
  ) as Record<string, string>;

  // url(…) désigne un dégradé ou un masque, non repris, ou un fichier d'un autre site
  return Object.fromEntries(
    Object.entries(attributes).filter(([, value]) => !/url\s*\(/i.test(value))
  );
}

function readNodes(parent: Element): SvgNode[] {
  return [...parent.children]
    .filter(({ localName }) => TAGS.includes(localName))
    .map(element => ({
      tag: element.localName,
      attributes: readAttributes(element),
      children: readNodes(element),
    }));
}

function readSvg(source: string): SvgIcon | null {
  const root = new DOMParser().parseFromString(source, "image/svg+xml").documentElement;
  const viewBox = root.getAttribute("viewBox") ?? "";

  if (root.localName !== "svg" || !/^[\d\s.,-]+$/.test(viewBox)) {
    return null;
  }

  const groups = [...root.children];
  const levels = LEVELS.map(id => {
    const group = groups.find(element => element.id === id && element.localName === "g");

    return group
      ? [{ tag: "g", attributes: readAttributes(group), children: readNodes(group) }]
      : [];
  });

  return { viewBox, levels };
}

/** L'icône d'une app telle qu'elle est enregistrée, ou null si elle n'est pas lisible */
export function parseSvgIcon(source: string): SvgIcon | null {
  if (!cache.has(source)) {
    cache.set(source, readSvg(source));
  }

  return cache.get(source) ?? null;
}
