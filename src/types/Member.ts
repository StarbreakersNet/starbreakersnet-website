/** Un membre vu par le back office */
export interface Member {
  id: string;
  username: string;
  tag: number;
  firstName: string | null;
  lastName: string | null;
  email: string;
  /** Adresse email confirmée */
  confirmed: boolean;
  disabled: boolean;
  createdAt: string;
  lastSignInAt: string | null;
  roleId: string | null;
  roleName: string | null;
}
