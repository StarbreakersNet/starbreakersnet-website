import { type Icon, IconKeyFilled, IconMailFilled, IconUserFilled } from "@tabler/icons-vue";
import type { AuthStep } from "@/types/AuthStep";

interface AuthStepContent {
  /** Titre au-dessus du formulaire */
  heading: string;
  /** Ce que contient l'anneau, et le message en dessous */
  icon: Icon;
  greeting: string;
  subtitle: string;
}

const MAIL = {
  icon: IconMailFilled,
  greeting: "Regardez vos mails",
  subtitle: "Le lien est en route.",
};

export const AUTH_STEPS: Record<AuthStep, AuthStepContent> = {
  login: {
    heading: "Connexion",
    icon: IconUserFilled,
    greeting: "Content de vous revoir",
    subtitle: "Votre compte, votre Buroh et vos réglages vous attendent.",
  },
  register: {
    heading: "Inscription",
    icon: IconUserFilled,
    greeting: "Bienvenue chez les Starbreakers",
    subtitle: "Une grande famille ouverte à tous, surtout aux plus marrants !",
  },
  forgot: {
    heading: "Mot de passe oublié",
    icon: IconKeyFilled,
    greeting: "Ça arrive à tout le monde",
    subtitle: "Un lien par mail, et c'est reparti.",
  },
  expired: {
    heading: "Ce lien ne marche plus",
    icon: IconMailFilled,
    greeting: "Trop tard pour ce lien",
    subtitle: "Un nouveau, et c'est reparti.",
  },
  registered: {
    ...MAIL,
    heading: "Merci de votre inscription !",
    subtitle: "Première inscription ? Un clic sur le lien, et c'est parti.",
  },
  confirmationSent: { heading: "Email envoyé", ...MAIL },
  resetSent: { heading: "Email envoyé", ...MAIL },
};

// Textes identiques que le compte existe ou non, pour ne pas révéler quels emails sont inscrits
export const AUTH_NOTICES: Partial<Record<AuthStep, string>> = {
  registered:
    "Si cette adresse n'a pas encore de compte, un lien de confirmation vient de lui être envoyé. Si elle en a déjà un, vous ne recevrez peut-être rien : connectez-vous, ou choisissez un nouveau mot de passe.",
  confirmationSent:
    "Si cette adresse attend encore sa confirmation, un nouveau lien vient de lui être envoyé.",
  resetSent:
    "Si un compte existe avec cette adresse, un email contenant un lien de réinitialisation vient d'être envoyé.",
};
