/** Un média choisi dans le back office */
export interface MediaValue {
  /** Adresse où le lire, ou celle, provisoire, du fichier choisi */
  src: string | null;
  /** Fichier de l'ordinateur, envoyé seulement à l'enregistrement */
  file: File | null;
}
