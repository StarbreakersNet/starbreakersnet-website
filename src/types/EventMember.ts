/** Un inscrit à un événement, dans l'ordre d'arrivée */
export interface EventMember {
  username: string;
  tag: number;
  /** Au-delà du nombre de places */
  waiting: boolean;
  /** Le membre connecté */
  mine: boolean;
  /** Seulement pour qui a le droit "Événements" */
  memberId: string | null;
}
