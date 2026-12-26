<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import { IconUserFilled } from "@tabler/icons-vue";
import AppRing from "@/components/AppRing.vue";
import CharterChapter from "@/components/charter/CharterChapter.vue";
import CharterTopic from "@/components/charter/CharterTopic.vue";
import HButton from "@/components/c/hButton.vue";
import HCard from "@/components/c/hCard.vue";
import HFlex from "@/components/c/hFlex.vue";
import HFormItem from "@/components/c/hFormItem.vue";
import HInput from "@/components/c/hInput.vue";
import CharterPanel from "@/components/charter/CharterPanel.vue";
import HP from "@/components/c/hP.vue";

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
        <h-p>
          Le clair n'est pas le négatif du sombre : il éclaire ce qui se lit, pas la marque.
        </h-p>
        <h-p>
          À la première visite, le site suit le réglage de l'appareil. Ensuite, on choisit dans le
          menu du profil.
        </h-p>
      </template>
      <div class="themes">
        <charter-panel v-for="theme in THEMES" :key="theme.id" :theme="theme.id" class="screen">
          <div class="member">
            <app-ring class="ring"><icon-user-filled /></app-ring>
            <strong>Camille</strong>
          </div>
          <div class="form">
            <strong class="heading">Informations</strong>
            <h-card size="small">
              <h-form-item :show-feedback="false" label="Nom d'utilisateur" label-placement="top">
                <h-input default-value="Camille" />
              </h-form-item>
            </h-card>
            <h-p depth="3">Visible par les autres membres.</h-p>
            <h-flex :size="10" wrap>
              <h-button secondary size="small">Annuler</h-button>
              <h-button size="small" type="primary">Enregistrer</h-button>
            </h-flex>
          </div>
        </charter-panel>
      </div>
      <div class="rules">
        <div>
          <strong>Ce qui ne change jamais</strong>
          <h-p depth="3">
            Le carrousel et ses textes blancs, les tuiles, la colonne bordeaux du compte et de la
            connexion, la page 404, le logo.
          </h-p>
        </div>
        <div>
          <strong>Ce qui change</strong>
          <h-p depth="3">
            Le fond des pages, les surfaces, le verre et leurs textes. Le bouton principal passe de
            l'accent au primaire.
          </h-p>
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
