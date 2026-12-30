import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

import { isAllowedEmail } from "@/lib/allowlist";
import { authCookieOptions, fetchWithTimeout, requiredEnv, withDeadline } from "@/lib/env";

const PUBLIC_PATHS = new Set(["/login", "/no-access"]);

/**
 * Refreshes the session cookie and turns away visitors early.
 * This is a first pass only: requireTeamMember() guards every data read.
 */
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const client = createServerClient(requiredEnv("SUPABASE_URL"), requiredEnv("SUPABASE_PUBLISHABLE_KEY"), {
    cookieOptions: authCookieOptions,
    global: { fetch: fetchWithTimeout },
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list, headers) => {
        for (const { name, value } of list) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of list) response.cookies.set(name, value, options);
        for (const [name, value] of Object.entries(headers)) response.headers.set(name, value);
      },
    },
  });

  // Verifies the token signature and refreshes it when it has expired.
  const result = await withDeadline(client.auth.getClaims());
  const data = result?.data;

  if (PUBLIC_PATHS.has(request.nextUrl.pathname)) return response;

  const email = data?.claims.email;
  if (!data) return redirectTo("/login", request, response);
  if (!isAllowedEmail(typeof email === "string" ? email : null)) {
    return redirectTo("/no-access", request, response);
  }
  return response;
}

function redirectTo(path: string, request: NextRequest, from: NextResponse) {
  const redirect = NextResponse.redirect(new URL(path, request.url));
  for (const cookie of from.cookies.getAll()) redirect.cookies.set(cookie);
  return redirect;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp|ico|txt)$).*)"],
};
