/** Un élément de dessin d'un SVG, réduit à ce que le site accepte d'afficher */
export interface SvgNode {
  tag: string;
  attributes: Record<string, string>;
  children: SvgNode[];
}

export interface SvgIcon {
  viewBox: string;
  /** Groupes level-1 à level-3, décalés pour donner la perspective ; vide si le niveau n'existe pas */
  levels: SvgNode[][];
}

export interface ImportedSvg {
  /** SVG réduit à ses tracés, prêt à enregistrer */
  icon: string;
  /** Éléments du fichier qui ne seront pas affichés */
  ignored: string[];
}
