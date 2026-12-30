import "server-only";

import { io } from "next/cache";
import { redirect } from "next/navigation";
import { cache } from "react";

import { isAllowedEmail } from "@/lib/allowlist";
import { withDeadline } from "@/lib/env";
import { createAuthClient } from "@/lib/supabase";
import type { TeamMember } from "@/types/project";

/** Asks the auth server who the user is; cookie contents alone are not trusted. One call per render. */
const currentEmail = cache(async (): Promise<string | null> => {
  // Supabase reads the clock to check token expiry. With partial prefetching, cookies() can
  // resolve during a prerender, so io() is what keeps this check to real requests only.
  await io();
  const client = await createAuthClient();
  const result = await withDeadline(client.auth.getUser());
  return result?.data.user?.email ?? null;
});

/** The access check for every page and data read. Any failure means no access. */
export async function requireTeamMember(): Promise<TeamMember> {
  const email = await currentEmail();
  if (!email) redirect("/login");
  if (!isAllowedEmail(email)) redirect("/no-access");
  return { email };
}
