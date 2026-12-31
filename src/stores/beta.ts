import { defineStore } from "pinia";
import { ref } from "vue";
import { useAppMessage } from "@/composables/useAppMessage";
import { IS_BETA } from "@/utils/environment";

type BetaAccess = "checking" | "locked" | "open";

// Mot de passe de la beta, vérifié par nginx (nginx.conf)
export const useBetaStore = defineStore("beta", () => {
  const message = useAppMessage();

  const access = ref<BetaAccess>(IS_BETA ? "checking" : "open");

  async function isRefused(password = "") {
    const { status } = await fetch("/beta-access", {
      headers: { "X-Beta-Password": encodeURIComponent(password) },
    });

    return status === 401;
  }

  async function checkAccess() {
    try {
      access.value = (await isRefused()) ? "locked" : "open";
    } catch (error) {
      console.warn("Accès à la beta", error);
      access.value = "open";
    }
  }

  async function unlock(password: string) {
    try {
      const refused = await isRefused(password);

      if (!refused) {
        access.value = "open";
      }
      return refused ? "refused" : "ok";
    } catch (error) {
      console.warn("Accès à la beta", error);
      message.error("La beta ne répond pas. Réessayez dans un instant.");
      return "failed";
    }
  }

  if (IS_BETA) {
    checkAccess();
  }

  return { access, unlock };
});
