<script lang="ts" setup>
import { computed } from "vue";
import AppIcon from "@/components/AppIcon.vue";
import AppRing from "@/components/AppRing.vue";
import SButton from "@/components/c/sButton.vue";
import SlidePanel from "@/components/SlidePanel.vue";
import type { AppItem } from "@/models/AppItem";
import { getPanelColor, getSlideColors } from "@/utils/slideColors";

// Grande illustration d'une app, affichée quand on vise sa tuile
const { app } = defineProps<{
  app: AppItem;
}>();

const colors = computed(() => getSlideColors(getPanelColor(app.color)));
</script>

<template>
  <slide-panel
    :colors
    :description="app.description"
    :title="app.name"
    class="app-slide"
    layout="left">
    <template #background>
      <app-ring class="ring">
        <app-icon :app="app" class="icon" />
      </app-ring>
    </template>
    <template #actions>
      <router-link
        v-if="app.routeName"
        v-slot="{ href, navigate }"
        :to="{ name: app.routeName }"
        custom>
        <s-button :href="href" tag="a" type="primary" @click="navigate($event)">
          {{ app.actionLabel }}
        </s-button>
      </router-link>
      <s-button
        v-else
        :href="app.externalLink ?? undefined"
        rel="noopener"
        tag="a"
        target="_blank"
        type="primary">
        {{ app.actionLabel }}
      </s-button>
    </template>
  </slide-panel>
</template>

<style lang="scss" scoped>
.app-slide {
  .ring {
    --ring-size: min(66svh, 44vw);
    --ring-color: #fff;

    position: absolute;
    top: 39svh;
    left: 73vw;
    margin: calc(var(--ring-size) / -2) 0 0 calc(var(--ring-size) / -2);
    transform: translate(
      calc(var(--parallax-x, 0) * -0.375rem),
      calc(var(--parallax-y, 0) * -0.375rem)
    );
  }

  .icon {
    transform: translate(
      calc(var(--parallax-x, 0) * -0.625rem),
      calc(var(--parallax-y, 0) * -0.625rem)
    );
  }

  @media (max-aspect-ratio: 1 / 1) {
    .ring {
      --ring-size: min(76vw, 46svh);

      top: 32svh;
      left: 50vw;
    }
  }
}
</style>
