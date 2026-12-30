import type { Metadata } from "next";
import { AuthLayout } from "@/components/auth/auth-layout";
import { LoginForm } from "@/components/auth/login-form";
import { LockIcon } from "@/components/ui/icons";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <AuthLayout>
      <h1 className="text-3xl font-bold tracking-tight">Log in</h1>
      <p className="mt-2 text-base text-muted">Pick up where your team left off.</p>
      <LoginForm />
      <p className="mt-6 flex items-start gap-2 text-muted">
        <LockIcon className="mt-0.5 size-4" />
        <span>
          <strong className="font-semibold text-ink">Team access only.</strong> Ask a team admin if
          you need an account.
        </span>
      </p>
    </AuthLayout>
  );
}
