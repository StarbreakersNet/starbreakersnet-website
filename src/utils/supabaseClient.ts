import { createClient } from "@supabase/supabase-js";

const REFRESH_TIMEOUT = 10000;

// Toutes les requêtes attendent le renouvellement du jeton : s'il ne répond pas, elles restent bloquées
function fetchInTime(input: RequestInfo | URL, init?: RequestInit) {
  const isRefresh = String(input).includes("grant_type=refresh_token");

  return fetch(input, isRefresh ? { ...init, signal: AbortSignal.timeout(REFRESH_TIMEOUT) } : init);
}

// Variables nommées comme dans le guide officiel Supabase pour Vue
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
  { global: { fetch: fetchInTime } }
);
