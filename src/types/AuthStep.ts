/** Étapes de la connexion en plein écran : quatre formulaires, puis trois "regardez vos mails" */
export type AuthStep =
  | "login"
  | "register"
  | "forgot"
  | "expired"
  | "registered"
  | "confirmationSent"
  | "resetSent";
