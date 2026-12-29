import type { ImportedSvg, SvgIcon, SvgNode } from "@/types/SvgIcon";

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

// Présents dans beaucoup d'exports, sans effet sur le dessin
const SILENT_TAGS = ["title", "desc", "metadata", "defs", "namedview"];
const WHITE = "#fff";

const serializer = new XMLSerializer();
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

// La taille et la position du SVG lui-même ne s'appliquent pas à un groupe
function readDrawingAttributes(root: Element) {
  return Object.fromEntries(
    Object.entries(readAttributes(root)).filter(([name]) => /^(fill|stroke|opacity)/.test(name))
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

function parseRoot(source: string) {
  const root = new DOMParser().parseFromString(source, "image/svg+xml").documentElement;

  return root instanceof SVGSVGElement && !root.querySelector("parsererror") ? root : null;
}

// Un style en ligne ("fill:#fff") devient des attributs, les seuls gardés
function applyInlineStyles(element: SVGElement) {
  for (const name of ATTRIBUTES) {
    const value = element.style.getPropertyValue(name);

    if (value) {
      element.setAttribute(name, value);
    }
  }
}

function getViewBox(root: SVGSVGElement) {
  const width = parseFloat(root.getAttribute("width") ?? "");
  const height = parseFloat(root.getAttribute("height") ?? "");

  return root.getAttribute("viewBox") ?? (width && height ? `0 0 ${width} ${height}` : null);
}

function paintWhite(node: SvgNode): SvgNode {
  const attributes = Object.fromEntries(
    Object.entries(node.attributes).map(([name, value]) => [
      name,
      value.toLowerCase() === "currentcolor" ? WHITE : value,
    ])
  );

  return { ...node, attributes, children: node.children.map(paintWhite) };
}

function createElement({ tag, attributes, children }: SvgNode) {
  const element = document.createElementNS("http://www.w3.org/2000/svg", tag);

  for (const [name, value] of Object.entries(attributes)) {
    element.setAttribute(name, value);
  }
  element.append(...children.map(createElement));

  return element;
}

function listIgnored(elements: Element[]) {
  const tags = elements
    .map(({ localName }) => localName)
    .filter(tag => !TAGS.includes(tag) && !SILENT_TAGS.includes(tag));
  const hasReference = elements.some(element =>
    ATTRIBUTES.some(name => /url\s*\(/i.test(element.getAttribute(name) ?? ""))
  );

  return [...new Set([...tags, ...(hasReference ? ["url()"] : [])])];
}

/**
 * Prépare un SVG choisi par un administrateur. Sans groupes level-1 à level-3, le dessin tient en un seul
 * niveau, et ce qui suit la couleur du texte ou n'a pas de couleur devient blanc.
 */
export function importSvgIcon(source: string): ImportedSvg | null {
  const root = parseRoot(source);
  const viewBox = root && getViewBox(root);

  if (!root || !viewBox) {
    return null;
  }

  const elements = [...root.querySelectorAll<SVGElement>("*")];

  [root, ...elements].forEach(applyInlineStyles);

  const inherited = { fill: WHITE, ...readDrawingAttributes(root) };
  const groups = [...root.children].filter(({ id }) => LEVELS.includes(id));
  const levels = groups.length
    ? groups.map(group => ({
        id: group.id,
        node: {
          tag: "g",
          attributes: { ...inherited, ...readAttributes(group) },
          children: readNodes(group),
        },
      }))
    : [
        {
          id: "level-2",
          node: paintWhite({ tag: "g", attributes: inherited, children: readNodes(root) }),
        },
      ];

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", viewBox);
  svg.append(
    ...levels.map(({ id, node }) => {
      const element = createElement(node);

      element.id = id;
      return element;
    })
  );

  return { icon: serializer.serializeToString(svg), ignored: listIgnored(elements) };
}
