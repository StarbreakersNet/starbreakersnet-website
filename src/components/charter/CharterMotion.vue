<script lang="ts" setup>
import CharterChapter from "@/components/charter/CharterChapter.vue";
import CharterTable from "@/components/charter/CharterTable.vue";
import CharterTopic from "@/components/charter/CharterTopic.vue";

const EASINGS = [
  {
    name: "Glisse",
    variable: "--ease-glide",
    description: "Diapos, connexion : part et arrive en douceur",
    points: [0.4, 0, 0.2, 1],
  },
  {
    name: "Pose",
    variable: "--ease-settle",
    description: "Tuiles, tiroir, panneaux : réagit tout de suite",
    points: [0.25, 0.8, 0.25, 1],
  },
  {
    name: "Anneau",
    variable: "--ease-ring",
    description: "Un grand élan, puis il se cale",
    points: [0.2, 0.8, 0.2, 1],
  },
];

const ANIMATIONS = [
  {
    name: "Diapo du carrousel",
    how: "Le panneau entier glisse, l'ancienne diapo recule de 30 %. Sujet, titre, phrase et boutons arrivent du même côté, flous puis nets",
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
    name: "Tiroir",
    how: "Le menu monte, le carrousel devient flou derrière",
    duration: "0,7 s",
    easing: "Pose",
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
        <p>
          Le mouvement dit d'où l'on vient. Vers la suite, tout arrive par la droite. En arrière,
          par la gauche.
        </p>
        <p>L'élément le plus lourd part d'abord, le texte suit, les boutons ferment la marche.</p>
        <p>
          <strong>Si la personne a demandé moins d'animations,</strong>
          tout s'affiche d'un coup, le carrousel ne défile plus seul et l'anneau ne tourne pas.
        </p>
      </template>
      <div class="easings">
        <div v-for="easing in EASINGS" :key="easing.name" class="easing">
          <svg aria-hidden="true" class="graph" viewBox="-6 -10 132 140">
            <path class="axes" d="M0 120H120M0 120V0" />
            <path :d="getCurve(easing.points)" class="curve" />
          </svg>
          <span class="track">
            <span :style="{ animationTimingFunction: `var(${easing.variable})` }" class="runner" />
          </span>
          <strong>{{ easing.name }}</strong>
          <p class="soft">{{ easing.description }}</p>
          <code>{{ easing.points.join(", ") }}</code>
        </div>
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
  .soft {
    font-size: 16px;
    line-height: 1.45;
    color: var(--color-text-soft);
  }

  code {
    font-size: 14px;
  }

  .easings {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(230px, 100%), 1fr));
    gap: 20px;
  }

  .easing {
    padding: 24px 26px;
    border-radius: 28px;
    background: var(--color-surface);
  }

  .graph {
    width: 132px;
    fill: none;
  }

  .axes {
    stroke: currentcolor;
    stroke-width: 1.5;
    opacity: 0.35;
  }

  .curve {
    stroke: var(--color-action);
    stroke-width: 5;
    stroke-linecap: round;
  }

  .track {
    display: block;
    height: 14px;
    margin: 16px 0;
    border-radius: 7px;
    background: var(--color-control);
    container-type: inline-size;
  }

  .runner {
    display: block;
    width: 14px;
    height: 14px;
    border-radius: 7px;
    background: var(--color-action);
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
    transform: translateX(calc(100cqw - 14px));
  }
}
</style>
