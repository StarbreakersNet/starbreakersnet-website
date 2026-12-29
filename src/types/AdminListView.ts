/** Une vue enregistrée d'une liste : un onglet au-dessus du tableau */
export interface AdminListView {
  value: string;
  label: string;
  /** Absent tant qu'il se charge */
  count?: number;
}
