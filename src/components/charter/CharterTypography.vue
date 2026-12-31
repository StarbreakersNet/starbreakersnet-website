<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import CharterChapter from "@/components/charter/CharterChapter.vue";
import CharterTable from "@/components/charter/CharterTable.vue";
import CharterTopic from "@/components/charter/CharterTopic.vue";
import SLi from "@/components/c/sLi.vue";
import SP from "@/components/c/sP.vue";
import SUl from "@/components/c/sUl.vue";

const themeVars = useThemeVars();

const WEIGHTS = [
  { value: 400, name: "Normal 400", usage: "Textes" },
  { value: 600, name: "Demi-gras 600", usage: "Libellés, liens" },
  { value: 700, name: "Gras 700", usage: "Titres, boutons" },
  { value: 800, name: "Extra-gras 800", usage: "Nom des tuiles" },
];

const SIZES = [
  { usage: "Titre de diapo", example: "Starbreakers", size: 75, phone: 43, weight: 700 },
  { usage: "Titre de page", example: "Connexion", size: 44, phone: 32, weight: 700 },
  { usage: "Titre de panneau", example: "À propos", size: 34, phone: 30, weight: 700 },
  { usage: "Titre de section", example: "Informations", size: 26, phone: 24, weight: 700 },
  {
    usage: "Phrase de diapo",
    example: "Une phrase courte, sous le titre.",
    size: 19,
    phone: 17,
    weight: 400,
  },
  { usage: "Texte", example: "Saisissez votre mot de passe.", size: 17, phone: 16, weight: 400 },
  { usage: "Bouton", example: "Se connecter", size: 17, phone: 16, weight: 700 },
  { usage: "Libellé", example: "Nouveau mot de passe", size: 15, phone: 15, weight: 600 },
  { usage: "Note", example: "Au moins 8 caractères", size: 14, phone: 14, weight: 400 },
];
</script>

<template>
  <charter-chapter class="charter-typography" title="Typographie">
    <charter-topic title="Figtree">
      <template #intro>
        <s-p>
          Une seule police, du titre de diapo au plus petit libellé. Ses formes rondes vont bien
          avec les tuiles, et elle reste lisible en petit.
        </s-p>
        <s-p>
          Elle est libre et gratuite, sur Google Fonts. Si elle ne charge pas, le site prend la
          police du système.
        </s-p>
      </template>
      <div class="specimen">
        <s-p class="name">Figtree</s-p>
        <s-p class="letters">
          AaBbCcDdEeFfGgHhIiJjKkLlMm
          <br />
          NnOoPpQqRrSsTtUuVvWwXxYyZz
          <br />
          0123456789 éèàçœ !?&amp;#
        </s-p>
        <s-ul align-text class="weights">
          <s-li v-for="{ value, name, usage } in WEIGHTS" :key="value" class="weight-row">
            <span :style="{ fontWeight: value }" class="weight">{{ name }}</span>
            <span>{{ usage }}</span>
          </s-li>
        </s-ul>
      </div>
    </charter-topic>

    <charter-topic title="Les tailles">
      <template #intro>
        <s-p>Neuf tailles, chacune a son usage. On n'en invente pas entre deux.</s-p>
        <s-p>Les titres sont serrés (-0,025 em) et jamais en capitales.</s-p>
        <s-p>Rien sous 14 px. Un paragraphe ne dépasse pas 75 caractères par ligne.</s-p>
        <s-p>Dans le code, elles s'écrivent en rem : 16 px font 1 rem.</s-p>
      </template>
      <charter-table :columns="['Usage', 'Exemple', 'Ordinateur', 'Téléphone', 'Graisse']">
        <tr v-for="{ usage, example, size, phone, weight } in SIZES" :key="usage">
          <td>{{ usage }}</td>
          <td>
            <span
              :class="{ title: size > 25 }"
              :style="{ fontSize: `${size / 16}rem`, fontWeight: weight }"
              class="example">
              {{ example }}
            </span>
          </td>
          <td>{{ size }} px</td>
          <td>{{ phone }} px</td>
          <td>{{ weight }}</td>
        </tr>
      </charter-table>
    </charter-topic>
  </charter-chapter>
</template>

<style lang="scss" scoped>
.charter-typography {
  .specimen {
    padding: clamp(1.5rem, 4vw, 3.5rem);
    border-radius: v-bind("themeVars.borderRadiusLarge");
    background: v-bind("themeVars.brandAccentColor");
    color: v-bind("themeVars.brandDeepColor");
    overflow: hidden;

    .n-p {
      color: inherit;
    }
  }

  .name {
    font-size: clamp(5rem, 15vw, 14.375rem);
    font-weight: 700;
    line-height: 0.9;
    letter-spacing: -0.05em;
  }

  .letters {
    margin: 2.5rem 0;
    font-size: clamp(1.125rem, 2.7vw, 2.375rem);
    font-weight: 600;
    line-height: 1.3;
    letter-spacing: -0.01em;
  }

  .weights {
    list-style: none;
  }

  .weight-row {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 1.25rem;
    margin: 0;
    padding: 0.5625rem 0;
    border-top: 1px solid color-mix(in srgb, currentcolor 30%, transparent);
    color: inherit;
  }

  .weight {
    font-size: 1.5rem;
  }

  .example {
    line-height: 1.05;
    white-space: nowrap;

    &.title {
      letter-spacing: -0.025em;
    }
  }
}
</style>
