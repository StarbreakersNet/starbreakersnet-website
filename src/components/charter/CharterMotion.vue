<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import CharterChapter from "@/components/charter/CharterChapter.vue";
import SCard from "@/components/c/sCard.vue";
import SP from "@/components/c/sP.vue";
import CharterTable from "@/components/charter/CharterTable.vue";
import CharterTopic from "@/components/charter/CharterTopic.vue";

const themeVars = useThemeVars();

const EASINGS = [
  {
    name: "Glisse",
    description: "Diapos, connexion : part et arrive en douceur",
    points: [0.4, 0, 0.2, 1],
  },
  {
    name: "Pose",
    description: "Tuiles, panneaux : réagit tout de suite",
    points: [0.25, 0.8, 0.25, 1],
  },
  {
    name: "Anneau",
    description: "Un grand élan, puis il se cale",
    points: [0.2, 0.8, 0.2, 1],
  },
];

const ANIMATIONS = [
  {
    name: "Diapo du carrousel",
    how: "Le panneau entier glisse et pousse l'ancien, ou suit la souris et le doigt. Sujet, titre, phrase et boutons arrivent du même côté, flous puis nets",
    duration: "1 s, 0,1 s d'écart",
    easing: "Glisse",
  },
  {
    name: "Connexion",
    how: "La colonne bordeaux arrive par la gauche, le formulaire par la droite",
    duration: "0,8 s",
    easing: "Glisse",
  },
  {
    name: "Tuile visée",
    how: "Elle grossit de 13 %, et les trois morceaux de l'icône se décalent. Un ressort les ramène",
    duration: "0,4 s",
    easing: "Pose",
  },
  { name: "Bouton", how: "Seule la couleur change", duration: "0,3 s", easing: "Glisse" },
  {
    name: "Anneau",
    how: "Un demi-tour quand le sujet change, un tour toutes les 1,3 s pendant un chargement",
    duration: "1,3 s",
    easing: "Anneau",
  },
  {
    name: "Ouverture du site",
    how: "Le logo arrive, puis le trait de l'étoile ouvre l'écran en deux. Une fois par onglet, un simple chargement ensuite",
    duration: "2,7 s",
    easing: "Voir les animations du logo",
  },
];

// Courbe de Bézier dans un carré de 120, l'axe vertical du SVG étant inversé
function getCurve([x1 = 0, y1 = 0, x2 = 1, y2 = 1]: number[]) {
  return `M0 120C${x1 * 120} ${120 - y1 * 120} ${x2 * 120} ${120 - y2 * 120} 120 0`;
}
</script>

<template>
  <charter-chapter class="charter-motion" title="Mouvement">
    <charter-topic title="Les animations">
      <template #intro>
        <s-p>
          Le mouvement dit d'où l'on vient. Vers la suite, tout arrive par la droite. En arrière,
          par la gauche.
        </s-p>
        <s-p>
          L'élément le plus lourd part d'abord, le texte suit, les boutons ferment la marche.
        </s-p>
        <s-p>
          <strong>Si la personne a demandé moins d'animations,</strong>
          tout s'affiche d'un coup, le carrousel ne défile plus seul et l'anneau ne tourne pas.
        </s-p>
      </template>
      <div class="easings">
        <s-card v-for="easing in EASINGS" :key="easing.name">
          <svg class="graph" viewBox="-6 -10 132 140">
            <path class="axes" d="M0 120H120M0 120V0" />
            <path :d="getCurve(easing.points)" class="curve" />
          </svg>
          <span class="track">
            <span
              :style="{ animationTimingFunction: `cubic-bezier(${easing.points.join()})` }"
              class="runner" />
          </span>
          <strong>{{ easing.name }}</strong>
          <s-p depth="3">{{ easing.description }}</s-p>
          <code>{{ easing.points.join(", ") }}</code>
        </s-card>
      </div>
      <charter-table :columns="['Quoi', 'Comment', 'Durée', 'Courbe']">
        <tr v-for="{ name, how, duration, easing } in ANIMATIONS" :key="name">
          <td>{{ name }}</td>
          <td class="wide">{{ how }}</td>
          <td>{{ duration }}</td>
          <td>{{ easing }}</td>
        </tr>
      </charter-table>
    </charter-topic>
  </charter-chapter>
</template>

<style lang="scss" scoped>
.charter-motion {
  code {
    font-size: 0.875rem;
  }

  .easings {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(14.375rem, 100%), 1fr));
    gap: 1.25rem;
  }

  .graph {
    width: 8.25rem;
    fill: none;
  }

  .axes {
    stroke: currentcolor;
    stroke-width: 1.5;
    opacity: 0.35;
  }

  .curve {
    stroke: v-bind("themeVars.primaryColor");
    stroke-width: 5;
    stroke-linecap: round;
  }

  .track {
    display: block;
    height: 0.875rem;
    margin: 1rem 0;
    border-radius: 0.4375rem;
    background: v-bind("themeVars.buttonColor2");
    container-type: inline-size;
  }

  .runner {
    display: block;
    width: 0.875rem;
    height: 0.875rem;
    border-radius: 0.4375rem;
    background: v-bind("themeVars.primaryColor");
    animation: charter-run 1.6s infinite alternate;
  }

  @media (prefers-reduced-motion: reduce) {
    .runner {
      animation: none;
    }
  }
}

@keyframes charter-run {
  to {
    transform: translateX(calc(100cqw - 0.875rem));
  }
}
</style>
