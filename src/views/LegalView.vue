<script lang="ts" setup>
import HFlex from "@/components/c/hFlex.vue";
import HButton from "@/components/c/hButton.vue";
import HUl from "@/components/c/hUl.vue";
import HLi from "@/components/c/hLi.vue";
import HA from "@/components/c/hA.vue";
import LegalSection from "@/components/LegalSection.vue";
import { CONTACT_EMAIL } from "@/utils/contact";
import { useRouter } from "vue-router";

// Dernière mise à jour du texte, à changer à chaque modification
const UPDATED_AT = "9 novembre 2026";

// Éditeur : particulier, à titre non professionnel, sous pseudonyme (art. 6, III-2 de la LCEN).
// Son identité est connue de l'hébergeur.
const EDITOR = "TheRedfoox";

// Coordonnées de l'hébergeur du serveur, reprises de https://www.ovhcloud.com/fr/terms-and-conditions/
const HOST = {
  name: "OVH SAS",
  address: "2 rue Kellermann, 59100 Roubaix, France",
  phone: "1007 (depuis la France)",
};

const CNIL_COMPLAINT_URL = "https://www.cnil.fr/fr/plaintes";

const router = useRouter();

function handleAccountClick() {
  router.push({ name: "account" });
}
</script>

<template>
  <div class="legal-view">
    <header class="head">
      <h1 class="title">Mentions légales et confidentialité</h1>
      <p class="soft">Mis à jour le {{ UPDATED_AT }}</p>
    </header>

    <legal-section title="Mentions légales">
      <p>
        StarbreakersNet est un site communautaire, sans but lucratif, édité à titre personnel et non
        professionnel. Conformément à l'article 6, III-2 de la loi n° 2004-575 du 21 juin 2004 pour
        la confiance dans l'économie numérique, l'éditeur a choisi de ne pas rendre publique son
        identité, qu'il a communiquée à l'hébergeur.
      </p>
      <dl class="contacts">
        <div>
          <dt>Éditeur</dt>
          <dd>{{ EDITOR }}</dd>
        </div>
        <div>
          <dt>Contact</dt>
          <dd>
            <h-a :href="`mailto:${CONTACT_EMAIL}`">{{ CONTACT_EMAIL }}</h-a>
          </dd>
        </div>
        <div>
          <dt>Hébergeur</dt>
          <dd>
            <strong>{{ HOST.name }}</strong>
            <br />
            {{ HOST.address }}
            <br />
            Téléphone : {{ HOST.phone }}
          </dd>
        </div>
      </dl>
    </legal-section>

    <legal-section title="Données collectées">
      <p>
        Un compte n'est pas nécessaire pour consulter le site. Si vous en créez un, nous traitons
        les données ci-dessous. Le responsable du traitement est l'éditeur du site, {{ EDITOR }},
        joignable à {{ CONTACT_EMAIL }}.
      </p>
      <h-ul class="tw:list-disc">
        <h-li>votre adresse email et votre pseudo, à l'inscription ;</h-li>
        <h-li>votre mot de passe, enregistré uniquement sous forme chiffrée (hachée) ;</h-li>
        <h-li>votre prénom et votre nom, seulement si vous les renseignez ;</h-li>
        <h-li>
          vos préférences d'affichage (thème clair ou sombre) et les widgets de votre page Buroh,
          avec leur contenu (notes, liens) et votre clé d'accès Unsplash si vous la renseignez ;
        </h-li>
        <h-li>
          des données techniques de connexion (adresse IP, date, navigateur), conservées dans les
          journaux du serveur pour la sécurité des comptes.
        </h-li>
      </h-ul>
    </legal-section>

    <legal-section title="Utilisation">
      <p>
        Ces données servent uniquement à faire fonctionner votre compte : vous connecter, vous
        envoyer les emails liés au compte (confirmation d'inscription, mot de passe oublié,
        changement d'adresse) et protéger le site contre les abus. Elles ne sont ni vendues, ni
        utilisées à des fins publicitaires. Ce traitement repose sur l'exécution du service que vous
        demandez en créant un compte.
      </p>
    </legal-section>

    <legal-section title="Stockage et accès">
      <p>
        Les données sont stockées sur un serveur loué chez {{ HOST.name }}, que nous administrons
        nous-mêmes, sans service d'analyse ni de publicité. Seuls les administrateurs du site y ont
        accès. Les emails liés au compte sont envoyés par le service de messagerie d'OVHcloud.
      </p>
    </legal-section>

    <legal-section title="Durée de conservation">
      <p>
        Vos données sont conservées tant que votre compte existe. Lorsque vous le supprimez, votre
        compte, votre profil et vos préférences sont effacés immédiatement ; les copies de
        sauvegarde du serveur disparaissent ensuite au fil de leur renouvellement.
      </p>
    </legal-section>

    <legal-section title="Cookies et stockage local">
      <p>
        Aucun cookie publicitaire ni de mesure d'audience. Votre navigateur garde seulement votre
        session, votre choix de thème et les widgets de votre page Buroh, nécessaires au
        fonctionnement du site : ils ne demandent donc pas de consentement. Le fond d'écran de Buroh
        y est gardé aussi : une image ou une vidéo choisie sur votre ordinateur n'est jamais envoyée
        au site.
      </p>
      <p class="soft">
        Les pages Discord et Le Zap affichent des contenus de services tiers, qui peuvent déposer
        leurs propres cookies. La vidéo YouTube est intégrée en mode "confidentialité renforcée".
        Sur Buroh, les icônes du widget Liens viennent de DuckDuckGo, qui ne reçoit que le nom de
        domaine de chaque lien, et la météo d'Open-Meteo, qui ne reçoit que les coordonnées de la
        ville choisie, ou de votre position arrondies à environ 1 km si vous l'utilisez. Les photos
        de fond d'écran viennent d'Unsplash, qui reçoit votre clé d'accès si vous en avez renseigné
        une. Une image ou une vidéo donnée par son adresse est chargée depuis le site qui l'héberge.
      </p>
    </legal-section>

    <legal-section title="Vos droits">
      <p>
        Vous pouvez consulter, modifier et supprimer votre compte depuis la page "Mon compte". Pour
        toute autre demande (accès, rectification, opposition, portabilité), écrivez-nous. Si vous
        estimez que vos droits ne sont pas respectés, vous pouvez saisir la CNIL (Commission
        nationale de l'informatique et des libertés).
      </p>
      <h-flex wrap>
        <h-button secondary @click="handleAccountClick()">Mon compte</h-button>
        <h-button :href="`mailto:${CONTACT_EMAIL}`" secondary tag="a">Nous écrire</h-button>
        <h-button :href="CNIL_COMPLAINT_URL" secondary tag="a" target="_blank">
          Saisir la CNIL
        </h-button>
      </h-flex>
    </legal-section>
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.legal-view {
  max-width: 1080px;

  .head {
    padding: 24px 0 56px;
  }

  .title {
    max-width: 14em;
    margin-bottom: 16px;
    font-size: clamp(2.375rem, 5vw, 4rem);
    font-weight: 700;
    line-height: 1.04;
    letter-spacing: -0.03em;
    text-wrap: balance;
  }

  .soft {
    color: var(--text-color-3);
  }

  .contacts {
    display: grid;
    gap: 14px;
    padding: 24px 28px;
    border-radius: var(--border-radius-large);
    background: var(--card-color);

    div {
      display: grid;
      grid-template-columns: 110px minmax(0, 1fr);
      gap: 16px;
    }

    dt {
      color: var(--text-color-3);
    }

    dd {
      overflow-wrap: anywhere;
    }
  }

  @media (max-width: variables.$sn-phone) {
    padding: 0 8px;

    .head {
      padding: 16px 0 40px;
    }

    .contacts {
      padding: 22px;

      div {
        grid-template-columns: minmax(0, 1fr);
        gap: 2px;
      }
    }
  }
}
</style>
