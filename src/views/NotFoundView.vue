<script lang="ts" setup>
import { IconHome } from "@tabler/icons-vue";
import { useRouter } from "vue-router";
import BrandPage from "@/components/BrandPage.vue";
import SButton from "@/components/c/sButton.vue";

const router = useRouter();

function handleHomeClick() {
  router.push({ name: "home" });
}
</script>

<template>
  <brand-page description="Cette page n'existe pas ou a été déplacée." title="Page introuvable">
    <template #ring>404</template>
    <template #actions>
      <s-button type="primary" @click="handleHomeClick()">
        <template #icon>
          <icon-home />
        </template>
        Retour à l'accueil
      </s-button>
    </template>
  </brand-page>
</template>
