<script lang="ts" setup>
import SFlex from "@/components/c/sFlex.vue";
import SButton from "@/components/c/sButton.vue";
import SUl from "@/components/c/sUl.vue";
import SLi from "@/components/c/sLi.vue";
import SDescriptions from "@/components/c/sDescriptions.vue";
import SDescriptionsItem from "@/components/c/sDescriptionsItem.vue";
import SA from "@/components/c/sA.vue";
import SP from "@/components/c/sP.vue";
import SH1 from "@/components/c/sH1.vue";
import LegalSection from "@/components/LegalSection.vue";
import PageContainer from "@/components/PageContainer.vue";
import { CONTACT_EMAIL } from "@/utils/contact";
import { useRouter } from "vue-router";

// Dernière mise à jour du texte, à changer à chaque modification
const UPDATED_AT = "30 décembre 2026";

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
  <page-container>
    <div class="legal-view">
      <s-flex :size="16" class="head" vertical>
        <s-h1 class="title">Mentions légales et confidentialité</s-h1>
        <s-p depth="3">Mis à jour le {{ UPDATED_AT }}</s-p>
      </s-flex>

      <legal-section title="Mentions légales">
        <s-p>
          StarbreakersNet est un site communautaire, sans but lucratif, édité à titre personnel et
          non professionnel. Conformément à l'article 6, III-2 de la loi n° 2004-575 du 21 juin 2004
          pour la confiance dans l'économie numérique, l'éditeur a choisi de ne pas rendre publique
          son identité, qu'il a communiquée à l'hébergeur.
        </s-p>
        <s-descriptions :column="1" bordered label-placement="left">
          <s-descriptions-item label="Éditeur">{{ EDITOR }}</s-descriptions-item>
          <s-descriptions-item label="Contact">
            <s-a :href="`mailto:${CONTACT_EMAIL}`">{{ CONTACT_EMAIL }}</s-a>
          </s-descriptions-item>
          <s-descriptions-item label="Hébergeur">
            <strong>{{ HOST.name }}</strong>
            <br />
            {{ HOST.address }}
            <br />
            Téléphone : {{ HOST.phone }}
          </s-descriptions-item>
        </s-descriptions>
      </legal-section>

      <legal-section title="Données collectées">
        <s-p>
          Un compte n'est pas nécessaire pour consulter le site. Si vous en créez un, nous traitons
          les données ci-dessous. Le responsable du traitement est l'éditeur du site, {{ EDITOR }},
          joignable à {{ CONTACT_EMAIL }}.
        </s-p>
        <s-ul class="tw:list-disc">
          <s-li>votre adresse email et votre pseudo, à l'inscription ;</s-li>
          <s-li>votre mot de passe, enregistré uniquement sous forme chiffrée (hachée) ;</s-li>
          <s-li>votre prénom et votre nom, seulement si vous les renseignez ;</s-li>
          <s-li>
            vos préférences d'affichage (thème clair ou sombre) et les widgets de votre page Buroh,
            avec leur contenu (notes, liens) et votre clé d'accès Unsplash si vous la renseignez ;
          </s-li>
          <s-li>
            vos inscriptions aux événements, avec leur date, et votre équipe pour un tournoi ;
          </s-li>
          <s-li>
            vos envois à la galerie, avec leur titre et leur date. Une capture est réencodée par
            votre navigateur avant l'envoi, ce qui retire les informations ajoutées par votre
            appareil, comme la position GPS ;
          </s-li>
          <s-li>
            des données techniques de connexion (adresse IP, date, navigateur), conservées dans les
            journaux du serveur pour la sécurité des comptes.
          </s-li>
        </s-ul>
      </legal-section>

      <legal-section title="Utilisation">
        <s-p>
          Ces données servent uniquement à faire fonctionner votre compte : vous connecter, vous
          envoyer les emails liés au compte (confirmation d'inscription, mot de passe oublié,
          changement d'adresse), tenir la liste des inscrits aux événements, publier vos envois à la
          galerie et protéger le site contre les abus. Elles ne sont ni vendues, ni utilisées à des
          fins publicitaires. Ce traitement repose sur l'exécution du service que vous demandez en
          créant un compte.
        </s-p>
      </legal-section>

      <legal-section title="Stockage et accès">
        <s-p>
          Les données sont stockées sur un serveur loué chez {{ HOST.name }}, que nous administrons
          nous-mêmes, sans service d'analyse ni de publicité. Seuls les administrateurs du site y
          ont accès. Deux exceptions. Si vous vous inscrivez à un événement, votre pseudo et son
          numéro sont visibles des autres membres connectés, sur la page de cet événement ; pour un
          tournoi en 1 contre 1, tout le monde peut les voir, résultats compris. Si l'un de vos
          envois à la galerie est validé, tout le monde peut le voir, avec votre pseudo et son
          numéro. Les emails liés au compte sont envoyés par le service de messagerie d'OVHcloud.
        </s-p>
      </legal-section>

      <legal-section title="Durée de conservation">
        <s-p>
          Vos données sont conservées tant que votre compte existe. Une inscription à un événement
          est effacée quand vous l'annulez, ou quand l'événement est supprimé. Vous pouvez supprimer
          un envoi à la galerie à tout moment ; le fichier d'un envoi refusé est supprimé aussitôt.
          Lorsque vous le supprimez, votre compte, votre profil, vos préférences et vos envois à la
          galerie sont effacés immédiatement ; les copies de sauvegarde du serveur disparaissent
          ensuite au fil de leur renouvellement.
        </s-p>
      </legal-section>

      <legal-section title="Cookies et stockage local">
        <s-p>
          Aucun cookie publicitaire ni de mesure d'audience. Votre navigateur garde seulement votre
          session, votre choix de thème et les widgets de votre page Buroh, nécessaires au
          fonctionnement du site : ils ne demandent donc pas de consentement. Le fond d'écran de
          Buroh y est gardé aussi : une image ou une vidéo choisie sur votre ordinateur n'est jamais
          envoyée au site.
        </s-p>
        <s-p depth="3">
          Les pages Discord et Le Zap affichent des contenus de services tiers, qui peuvent déposer
          leurs propres cookies. La vidéo YouTube est intégrée en mode "confidentialité renforcée".
          Dans la galerie, l'image d'un clip YouTube vient de Google, et le lecteur de YouTube ou de
          Twitch ne se charge que si vous ouvrez le clip. Sur Buroh, les icônes du widget Liens
          viennent de DuckDuckGo, qui ne reçoit que le nom de domaine de chaque lien, et la météo
          d'Open-Meteo, qui ne reçoit que les coordonnées de la ville choisie, ou de votre position
          arrondies à environ 1 km si vous l'utilisez. Les photos de fond d'écran viennent
          d'Unsplash, qui reçoit votre clé d'accès si vous en avez renseigné une. Une image ou une
          vidéo donnée par son adresse est chargée depuis le site qui l'héberge.
        </s-p>
      </legal-section>

      <legal-section title="Vos droits">
        <s-p>
          Vous pouvez consulter, modifier et supprimer votre compte depuis la page "Mon compte".
          Pour toute autre demande (accès, rectification, opposition, portabilité), écrivez-nous. Si
          vous estimez que vos droits ne sont pas respectés, vous pouvez saisir la CNIL (Commission
          nationale de l'informatique et des libertés).
        </s-p>
        <s-flex wrap>
          <s-button secondary @click="handleAccountClick()">Mon compte</s-button>
          <s-button :href="`mailto:${CONTACT_EMAIL}`" secondary tag="a">Nous écrire</s-button>
          <s-button :href="CNIL_COMPLAINT_URL" secondary tag="a" target="_blank">
            Saisir la CNIL
          </s-button>
        </s-flex>
      </legal-section>
    </div>
  </page-container>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.legal-view {
  width: 100%;
  max-width: 67.5rem;
  margin-inline: auto;

  .head {
    padding: 1.5rem 0 3.5rem;
  }

  .title {
    max-width: 14em;
    font-size: clamp(2.375rem, 5vw, 4rem);
  }

  @media (max-width: variables.$sn-phone) {
    padding: 0 0.5rem;

    .head {
      padding: 1rem 0 2.5rem;
    }
  }
}
</style>
