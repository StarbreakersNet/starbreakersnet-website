<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import { computed, reactive, useTemplateRef } from "vue";
import SA from "@/components/c/sA.vue";
import SFlex from "@/components/c/sFlex.vue";
import SLi from "@/components/c/sLi.vue";
import STooltip from "@/components/c/sTooltip.vue";
import SUl from "@/components/c/sUl.vue";
import { type FitState, useFitContent } from "@/composables/useFitContent";
import type { LinksSettings } from "@/types/Widget";

const { settings } = defineProps<{
  settings: LinksSettings;
}>();

const emit = defineEmits<{
  fit: [state: FitState];
}>();

const themeVars = useThemeVars();

// Icônes servies par DuckDuckGo (seul le nom de domaine lui est transmis), lettre à défaut
const failedIcons = reactive(new Set<string>());

// Teinte stable par site, pour la lettre affichée sans icône
function hueOf(host: string) {
  const sum = [...host].reduce((total, char) => total + char.charCodeAt(0), 0);

  return sum % 360;
}

const links = computed(() =>
  settings.links.map(link => {
    const host = new URL(link.url).hostname;
    const title = link.title || host.replace(/^www\./, "");

    return {
      ...link,
      title,
      icon: `https://icons.duckduckgo.com/ip3/${host}.ico`,
      initial: title.charAt(0).toUpperCase(),
      hue: hueOf(host),
    };
  })
);

const target = computed(() => (settings.newTab ? "_blank" : undefined));

const rel = computed(() => (settings.newTab ? "noopener noreferrer" : undefined));

// Pas d'ascenseur : icônes réduites pour que tous les liens tiennent (voir useFitContent)
const rootRef = useTemplateRef<HTMLElement>("rootRef");

const { overflowing } = useFitContent(rootRef, [links], {
  onFit: state => emit("fit", state),
});
</script>

<template>
  <div ref="rootRef" :class="{ clipped: overflowing }" class="links">
    <s-flex v-if="links.length === 0" class="empty" justify="center">
      Aucun lien pour l'instant. Ajoutez-en dans les réglages du widget.
    </s-flex>
    <s-ul v-else align-text class="list">
      <s-li v-for="link in links" :key="link.id" class="item">
        <s-tooltip>
          <template #trigger>
            <s-a :href="link.url" :rel="rel" :target="target" class="link">
              <span class="icon">
                <img
                  v-if="!failedIcons.has(link.id)"
                  class="site-icon"
                  :src="link.icon"
                  alt=""
                  loading="lazy"
                  referrerpolicy="no-referrer"
                  @error="failedIcons.add(link.id)" />
                <span v-else :style="{ '--hue': link.hue }" class="initial">
                  {{ link.initial }}
                </span>
              </span>
              <span class="title">{{ link.title }}</span>
            </s-a>
          </template>
          {{ link.url }}
        </s-tooltip>
      </s-li>
    </s-ul>
  </div>
</template>

<style lang="scss" scoped>
// Tailles en em, proportionnelles à --fit
.links {
  width: 100%;
  height: 100%;
  padding: 1rem 1.125rem;
  overflow: hidden;
  align-content: safe center;
  font-size: calc(var(--fit, 1) * 0.9375rem);

  &.clipped {
    mask-image: linear-gradient(to bottom, #000 80%, transparent);
  }
}

// Colonnes calculées en CSS et non par s-grid, qui mesure sa largeur après coup : l'échelle des
// icônes serait calculée sur une seule colonne
.list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5rem;
  font-size: inherit;
  list-style: none;

  @container (min-width: 300px) {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

.item {
  margin: 0;
}

.empty {
  height: 100%;
  padding: 0 0.5rem;
  text-align: center;
  font-size: 0.9rem;
  color: v-bind("themeVars.textColor3");
}

.link {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.55em;
  padding: 0.3em 0;
  border-radius: 1.25rem;
  color: inherit;
  text-decoration: none;

  &:hover .icon,
  &:focus-visible .icon {
    scale: 1.12;
    box-shadow:
      inset 0 1.5px 1px -0.5px rgb(255 255 255 / 0.5),
      0 14px 22px -8px rgb(0 0 0 / 0.55);
  }

  &:focus-visible {
    outline: 2px solid v-bind("themeVars.textColor1");
  }
}

.icon {
  display: grid;
  place-items: center;
  width: 4.4em;
  height: 4.4em;
  border-radius: 1.32em;
  background: linear-gradient(155deg, #fff, #ebe4e1 62%);
  box-shadow: inset 0 1.5px 1px -0.5px rgb(255 255 255 / 0.5);
  overflow: hidden;
  transition:
    scale 0.35s v-bind("themeVars.cubicBezierEaseInOut"),
    box-shadow 0.35s v-bind("themeVars.cubicBezierEaseInOut");

  .site-icon {
    width: 2.2em;
    height: 2.2em;
    object-fit: contain;
  }

  .initial {
    display: grid;
    place-items: center;
    width: 100%;
    height: 100%;
    background: linear-gradient(155deg, hsl(var(--hue) 50% 50%), hsl(var(--hue) 60% 30%) 62%);
    color: white;
    font-size: 2em;
    font-weight: 700;
  }
}

.title {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 0.93em;
  font-weight: 600;
}
</style>
