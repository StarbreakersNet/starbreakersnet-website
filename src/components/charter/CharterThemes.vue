<script lang="ts" setup>
import { IconUserFilled } from "@tabler/icons-vue";
import AppRing from "@/components/AppRing.vue";
import CharterChapter from "@/components/charter/CharterChapter.vue";
import CharterTopic from "@/components/charter/CharterTopic.vue";
import HButton from "@/components/c/hButton.vue";
import HFlex from "@/components/c/hFlex.vue";
import HFormItem from "@/components/c/hFormItem.vue";
import HInput from "@/components/c/hInput.vue";
import HThemeProvider from "@/components/c/hThemeProvider.vue";

const THEMES = [
  { id: "dark", name: "Thème sombre" },
  { id: "light", name: "Thème clair" },
] as const;
</script>

<template>
  <charter-chapter class="charter-themes" title="Thèmes">
    <charter-topic title="Sombre et clair">
      <template #intro>
        <p>Le clair n'est pas le négatif du sombre : il éclaire ce qui se lit, pas la marque.</p>
        <p>
          À la première visite, le site suit le réglage de l'appareil. Ensuite, on choisit dans le
          menu du profil.
        </p>
      </template>
      <div class="themes">
        <h-theme-provider v-for="theme in THEMES" :key="theme.id" :theme="theme.id" class="screen">
          <div class="member">
            <app-ring class="ring"><icon-user-filled /></app-ring>
            <strong>Camille</strong>
          </div>
          <div class="form">
            <strong class="heading">Informations</strong>
            <div class="group">
              <h-form-item :show-feedback="false" label="Nom d'utilisateur" label-placement="top">
                <h-input default-value="Camille" />
              </h-form-item>
            </div>
            <p class="soft">Visible par les autres membres.</p>
            <h-flex :size="10" wrap>
              <h-button secondary size="small">Annuler</h-button>
              <h-button size="small" type="primary">Enregistrer</h-button>
            </h-flex>
          </div>
        </h-theme-provider>
      </div>
      <div class="rules">
        <div>
          <strong>Ce qui ne change jamais</strong>
          <p class="soft">
            Le carrousel et ses textes blancs, les tuiles, la colonne bordeaux du compte et de la
            connexion, la page 404, le logo.
          </p>
        </div>
        <div>
          <strong>Ce qui change</strong>
          <p class="soft">
            Le fond des pages, les surfaces, le verre et leurs textes. Le bouton principal passe de
            l'accent au primaire.
          </p>
        </div>
      </div>
    </charter-topic>
  </charter-chapter>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.charter-themes {
  .soft {
    font-size: 1rem;
    line-height: 1.45;
    color: var(--text-color-3);
  }

  .themes {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(400px, 100%), 1fr));
    gap: 20px;
  }

  .screen {
    display: grid;
    grid-template-columns: 36% minmax(0, 1fr);
    min-height: 420px;
    border-radius: var(--border-radius-large);
    background: var(--body-color);
    overflow: hidden;

    @media (max-width: variables.$sn-phone) {
      grid-template-columns: minmax(0, 1fr);
    }
  }

  .member {
    padding: 28px 0;
    display: grid;
    place-items: center;
    align-content: center;
    gap: 12px;
    background: var(--brand-deep-color);
    color: #fff;
  }

  .ring {
    --ring-size: 120px;
  }

  .form {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 16px;
    padding: 28px 24px;
  }

  .heading {
    font-size: 1.625rem;
    letter-spacing: -0.02em;
  }

  .group {
    padding: 18px 20px 22px;
    border-radius: 24px;
    background: var(--card-color);
  }

  .rules {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(260px, 100%), 1fr));
    gap: 24px 20px;
  }
}
</style>
