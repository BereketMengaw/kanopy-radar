"use server";

import { redirect } from "next/navigation";

import { isAllowedEmail } from "@/lib/allowlist";
import { createAuthClient } from "@/lib/supabase";
import type { SignInState } from "@/types/project";

/** A name without "@" is short for a test account, so "reviewer" means reviewer@example.com. */
function toEmail(login: string): string {
  const name = login.trim().toLowerCase();
  return name.includes("@") ? name : `${name}@example.com`;
}

export async function signIn(_state: SignInState, formData: FormData): Promise<SignInState> {
  const email = formData.get("email");
  const password = formData.get("password");
  if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
    return { error: "Enter your email or username, and your password." };
  }
  if (email.length > 320 || password.length > 1024) {
    return { error: "Incorrect login or password." };
  }

  const client = await createAuthClient();
  const { data, error } = await client.auth.signInWithPassword({
    email: toEmail(email),
    password,
  });
  if (error) {
    if (error.status === 429) {
      return { error: "Too many attempts. Wait a few minutes and try again." };
    }
    if (!error.status || error.status >= 500) {
      console.error("Sign-in service failed:", error.message);
      return { error: "Sign-in is unavailable right now. Try again shortly." };
    }
    // The same message for an unknown email, a wrong password and an unconfirmed account.
    return { error: "Incorrect login or password." };
  }

  redirect(isAllowedEmail(data.user.email) ? "/" : "/no-access");
}

export async function signOut(): Promise<void> {
  const client = await createAuthClient();
  // "local" ends this session only and clears its cookies even if the auth server is down.
  await client.auth.signOut({ scope: "local" });
  redirect("/login");
}
