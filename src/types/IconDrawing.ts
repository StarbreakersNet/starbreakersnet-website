/** Une icône Tabler telle qu'elle est enregistrée : son nom, et ses tracés dans un carré de 24 */
export interface IconDrawing {
  name: string;
  /** Icône pleine, sans contour */
  filled: boolean;
  paths: IconPath[];
}

export interface IconPath {
  d: string;
  fill?: string;
  stroke?: string;
  opacity?: string;
}
