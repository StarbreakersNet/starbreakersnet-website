/** Un choix fait dans le menu d'une ligne d'AdminTable */
export interface AdminRowAction<T> {
  key: string;
  row: T;
}
