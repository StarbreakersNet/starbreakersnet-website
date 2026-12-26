<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import { IconUserFilled } from "@tabler/icons-vue";
import AppRing from "@/components/AppRing.vue";
import CharterChapter from "@/components/charter/CharterChapter.vue";
import CharterTopic from "@/components/charter/CharterTopic.vue";
import SButton from "@/components/c/sButton.vue";
import SCard from "@/components/c/sCard.vue";
import SFlex from "@/components/c/sFlex.vue";
import SFormItem from "@/components/c/sFormItem.vue";
import SInput from "@/components/c/sInput.vue";
import CharterPanel from "@/components/charter/CharterPanel.vue";
import SP from "@/components/c/sP.vue";

const themeVars = useThemeVars();

const THEMES = [
  { id: "dark", name: "Thème sombre" },
  { id: "light", name: "Thème clair" },
] as const;
</script>

<template>
  <charter-chapter class="charter-themes" title="Thèmes">
    <charter-topic title="Sombre et clair">
      <template #intro>
        <s-p>
          Le clair n'est pas le négatif du sombre : il éclaire ce qui se lit, pas la marque.
        </s-p>
        <s-p>
          À la première visite, le site suit le réglage de l'appareil. Ensuite, on choisit dans le
          menu du profil.
        </s-p>
      </template>
      <div class="themes">
        <charter-panel v-for="theme in THEMES" :key="theme.id" :theme="theme.id" class="screen">
          <div class="member">
            <app-ring class="ring"><icon-user-filled /></app-ring>
            <strong>Camille</strong>
          </div>
          <div class="form">
            <strong class="heading">Informations</strong>
            <s-card size="small">
              <s-form-item :show-feedback="false" label="Nom d'utilisateur" label-placement="top">
                <s-input default-value="Camille" />
              </s-form-item>
            </s-card>
            <s-p depth="3">Visible par les autres membres.</s-p>
            <s-flex :size="10" wrap>
              <s-button secondary size="small">Annuler</s-button>
              <s-button size="small" type="primary">Enregistrer</s-button>
            </s-flex>
          </div>
        </charter-panel>
      </div>
      <div class="rules">
        <div>
          <strong>Ce qui ne change jamais</strong>
          <s-p depth="3">
            Le carrousel et ses textes blancs, les tuiles, la colonne bordeaux du compte et de la
            connexion, la page 404, le logo.
          </s-p>
        </div>
        <div>
          <strong>Ce qui change</strong>
          <s-p depth="3">
            Le fond des pages, les surfaces, le verre et leurs textes. Le bouton principal passe de
            l'accent au primaire.
          </s-p>
        </div>
      </div>
    </charter-topic>
  </charter-chapter>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.charter-themes {
  .themes {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(25rem, 100%), 1fr));
    gap: 1.25rem;
  }

  .screen {
    display: grid;
    grid-template-columns: 36% minmax(0, 1fr);
    min-height: 26.25rem;
    overflow: hidden;

    @media (max-width: variables.$sn-phone) {
      grid-template-columns: minmax(0, 1fr);
    }
  }

  .member {
    padding: 1.75rem 0;
    display: grid;
    place-items: center;
    align-content: center;
    gap: 0.75rem;
    background: v-bind("themeVars.brandDeepColor");
    color: #fff;
  }

  .ring {
    --ring-size: 7.5rem;
  }

  .form {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 1rem;
    padding: 1.75rem 1.5rem;
  }

  .heading {
    font-size: 1.625rem;
    letter-spacing: -0.02em;
  }

  .rules {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(16.25rem, 100%), 1fr));
    gap: 1.5rem 1.25rem;
  }
}
</style>
