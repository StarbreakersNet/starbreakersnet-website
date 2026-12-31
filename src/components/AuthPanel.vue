<script lang="ts" setup>
import { useThemeVars } from "naive-ui";
import { nextTick, useTemplateRef, watch, type ComponentPublicInstance } from "vue";
import GlassPanel from "@/components/GlassPanel.vue";
import AppRing from "@/components/AppRing.vue";
import SP from "@/components/c/sP.vue";
import SH1 from "@/components/c/sH1.vue";
import SThemeProvider from "@/components/c/sThemeProvider.vue";

// Écran de connexion en deux colonnes : l'anneau et son message à gauche, le formulaire à droite
const {
  step = "",
  backward = false,
  loading = false,
  successes = 0,
  refusals = 0,
  connected = false,
  hasHeader = false,
} = defineProps<{
  /** Étape affichée : l'anneau fait un demi-tour et le formulaire glisse quand elle change */
  step?: string;
  heading: string;
  greeting: string;
  subtitle: string;
  /** Le formulaire arrive par la gauche, pour un retour en arrière */
  backward?: boolean;
  loading?: boolean;
  /** Voir AppRing.vue */
  successes?: number;
  refusals?: number;
  /** Il ne reste que l'anneau, qui bat par-dessus la page pendant que le panneau s'en va */
  connected?: boolean;
  /** Affiché comme une page, l'en-tête du site par-dessus : son haut lui laisse la place */
  hasHeader?: boolean;
}>();

const themeVars = useThemeVars();

const headingRef = useTemplateRef<ComponentPublicInstance>("headingRef");

// Le bouton qui avait le focus vient de disparaître : sans cela, le clavier repartirait du début
watch(
  () => step,
  async () => {
    await nextTick();
    headingRef.value?.$el.focus({ preventScroll: true });
  }
);
</script>

<template>
  <div :class="{ backward, connected, 'has-header': hasHeader }" class="auth-panel">
    <s-theme-provider class="welcome" tag="section" theme="dark">
      <div class="halo" />
      <app-ring
        :loading="loading && !connected"
        :refusals
        :subject="step"
        :successes="successes + Number(connected)"
        class="ring">
        <span :key="`${step}-${connected}`" class="ring-subject">
          <slot name="ring" />
        </span>
      </app-ring>
      <div :key="step" class="message">
        <s-p class="greeting">{{ greeting }}</s-p>
        <s-p class="subtitle">{{ subtitle }}</s-p>
      </div>
    </s-theme-provider>
    <glass-panel class="form-side" tag="section" thickness="dense">
      <div :key="step" class="form-column">
        <s-h1 ref="headingRef" class="heading" tabindex="-1">{{ heading }}</s-h1>
        <slot />
      </div>
    </glass-panel>
  </div>
</template>

<style lang="scss" scoped>
@use "@/assets/variables";

.auth-panel {
  --from: 1;

  display: grid;
  grid-template-columns: minmax(0, 44fr) minmax(0, 56fr);
  width: 100vw;
  height: 100dvh;
  overflow: hidden;

  &.backward {
    --from: -1;
  }

  .welcome {
    position: relative;
    overflow: hidden;
    background: v-bind("themeVars.brandDeepColor");
  }

  .halo {
    position: absolute;
    top: 41dvh;
    left: 50%;
    width: min(74vw, 120dvh);
    aspect-ratio: 1;
    background: radial-gradient(
      closest-side,
      rgb(154 22 20 / 0.75),
      rgb(120 12 12 / 0.35) 45%,
      transparent
    );
    translate: -50% -50%;
  }

  .ring {
    --ring-size: min(33vw, 54dvh);

    position: absolute;
    top: 41dvh;
    left: 50%;
    translate: -50% -50%;
  }

  .ring-subject {
    display: grid;
    place-items: center;
    font-weight: 800;
    letter-spacing: -0.03em;
    animation: subject-in 0.4s cubic-bezier(0.34, 1.56, 0.64, 1) 0.25s backwards;
  }

  .message {
    position: absolute;
    top: calc(41dvh + min(16.5vw, 27dvh) + 2.125rem);
    right: 0;
    left: 0;
    padding: 0 2rem;
    text-align: center;

    > * {
      animation: step-in 0.7s v-bind("themeVars.cubicBezierEaseInOut") backwards;
    }
  }

  .greeting {
    font-size: clamp(1.75rem, 3.3vw, 3.125rem);
    font-weight: 700;
    line-height: 1.08;
    letter-spacing: -0.025em;
    text-wrap: balance;
    overflow-wrap: anywhere;
  }

  .subtitle {
    max-width: 26em;
    margin: 0.625rem auto 0;
    font-size: 1.125rem;
    line-height: 1.45;
    text-wrap: balance;
    animation-delay: 0.08s;
  }

  .form-side {
    display: grid;
    grid-template-columns: minmax(0, 27.5rem);
    align-items: center;
    justify-content: center;
    padding: 4.5rem 1.75rem;
    box-shadow: none;
    overflow-y: auto;
  }

  .form-column {
    font-size: 1rem;

    > :deep(*),
    > :deep(.n-form > *) {
      animation: step-in 0.55s v-bind("themeVars.cubicBezierEaseInOut") backwards;
    }

    > :deep(.n-form > :nth-child(2)) {
      animation-delay: 0.05s;
    }

    > :deep(.n-form > :nth-child(3)) {
      animation-delay: 0.1s;
    }

    > :deep(.n-form > :nth-child(n + 4)) {
      animation-delay: 0.15s;
    }

    :deep(.footer) {
      margin-top: 1.25rem;
    }

    :deep(.submit) {
      width: 100%;
    }
  }

  .heading {
    margin-bottom: 1.625rem;
    outline: none;
  }

  // Tablette et téléphone : l'anneau au-dessus du formulaire, le tout défile ensemble
  @media (max-width: variables.$sn-tablet) {
    display: block;
    overflow-y: auto;
    background: color-mix(
      in srgb,
      v-bind("themeVars.modalColor") 60%,
      v-bind("themeVars.pageColor")
    );

    .welcome {
      height: calc(16.75rem + var(--header-space, 0rem));
    }

    .halo {
      top: calc(6.75rem + var(--header-space, 0rem));
      width: 32.5rem;
    }

    .ring {
      --ring-size: 10.25rem;

      top: calc(6.75rem + var(--header-space, 0rem));
    }

    .message {
      top: calc(12.75rem + var(--header-space, 0rem));
    }

    .greeting {
      font-size: 1.6875rem;
    }

    .subtitle {
      display: none;
    }

    .form-side {
      padding: 1.875rem 1.5rem 2.5rem;
      overflow: visible;
      background: none;
    }

    .heading {
      margin-bottom: 1.25rem;
    }

    &.has-header {
      --header-space: 2.75rem;
    }
  }

  @media (max-width: variables.$sn-phone) {
    &.has-header {
      --header-space: 0rem;

      background: none;

      .welcome {
        height: auto;
        margin: 5rem 0.875rem 0;
        border-radius: v-bind("themeVars.borderRadiusLarge");
      }

      .message {
        position: relative;
        top: 0;
        padding: 12.75rem 2rem 1.75rem;
      }
    }
  }

  &.connected {
    background: none;

    .welcome {
      overflow: visible;
      background: none;
      transition: background-color 0.25s ease;
    }

    // Juste autour de l'anneau, pour qu'il se lise sur n'importe quelle page
    .halo {
      width: min(43vw, 70dvh);
      background: radial-gradient(closest-side, rgb(110 9 9 / 0.94) 74%, transparent);

      @media (max-width: variables.$sn-tablet) {
        width: 13.375rem;
      }
    }

    .message,
    .form-side {
      opacity: 0;
      transition: opacity 0.25s ease;
    }

    .ring-subject {
      animation-delay: 0.1s;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .ring-subject,
    .message > *,
    .form-column > :deep(*),
    .form-column > :deep(.n-form > *) {
      animation: none;
    }
  }
}

@keyframes subject-in {
  from {
    scale: 0.4;
    opacity: 0;
  }

  25% {
    opacity: 1;
  }
}

@keyframes step-in {
  from {
    opacity: 0;
    filter: blur(8px);
    translate: calc(var(--from) * 5.625rem) 0;
  }
}
</style>
