import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth/auth-layout";
import { Button } from "@/components/ui/button";
import { LockIcon } from "@/components/ui/icons";
import { signOut } from "@/lib/auth-actions";

export const metadata: Metadata = { title: "No access" };

export default function NoAccessPage() {
  return (
    <AuthLayout>
      <span className="flex size-12 items-center justify-center rounded-xl bg-accent-soft text-accent">
        <LockIcon className="size-6" />
      </span>
      <h1 className="mt-5 text-3xl font-bold tracking-tight text-balance">
        This account has no access
      </h1>
      <p className="mt-3 text-base leading-relaxed text-muted">
        You are logged in, but this account is not on the team list. Ask a team admin to add you, or
        log out and use another account.
      </p>
      <form action={signOut} className="mt-8">
        <Button type="submit" size="lg" className="w-full">
          Log out
        </Button>
      </form>
    </AuthLayout>
  );
}
