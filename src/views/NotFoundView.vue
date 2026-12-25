<script lang="ts" setup>
import { IconHome } from "@tabler/icons-vue";
import { useRouter } from "vue-router";
import BrandPage from "@/components/BrandPage.vue";
import HButton from "@/components/c/hButton.vue";

const router = useRouter();

function handleHomeClick() {
  router.push({ name: "home" });
}
</script>

<template>
  <brand-page description="Cette page n'existe pas ou a été déplacée." title="Page introuvable">
    <template #ring>404</template>
    <template #actions>
      <h-button type="primary" @click="handleHomeClick()">
        <template #icon>
          <icon-home />
        </template>
        Retour à l'accueil
      </h-button>
    </template>
  </brand-page>
</template>
