import "server-only";

import { createServerClient } from "@supabase/ssr";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

import { authCookieOptions, fetchWithTimeout, requiredEnv } from "@/lib/env";

/** Acts as the signed-in user. Used for authentication only, never to read contracts. */
export async function createAuthClient() {
  const store = await cookies();
  return createServerClient(requiredEnv("SUPABASE_URL"), requiredEnv("SUPABASE_PUBLISHABLE_KEY"), {
    cookieOptions: authCookieOptions,
    global: { fetch: fetchWithTimeout },
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          for (const { name, value, options } of list) store.set(name, value, options);
        } catch {
          // Server Components cannot write cookies; src/proxy.ts refreshes the session.
        }
      },
    },
  });
}

let admin: SupabaseClient | undefined;

/** Bypasses row level security. Call only after requireTeamMember(). */
export function adminClient(): SupabaseClient {
  admin ??= createClient(requiredEnv("SUPABASE_URL"), requiredEnv("SUPABASE_SECRET_KEY"), {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: fetchWithTimeout },
  });
  return admin;
}
