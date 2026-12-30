"use client";

import { useActionState, useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { largeInputClass } from "@/components/ui/input";
import { signIn } from "@/lib/auth-actions";

export function LoginForm() {
  const id = useId();
  const [state, action, pending] = useActionState(signIn, { error: null });
  // Kept in state because React clears the form after the action, and only the password should go.
  const [email, setEmail] = useState("");
  const showError = state.error && !pending;

  return (
    <form action={action} className="mt-7 space-y-5">
      {showError && (
        <p id={`${id}-error`} role="alert" className="rounded-md bg-danger-soft px-4 py-3 font-medium text-danger">
          {state.error}
        </p>
      )}
      <div>
        <label htmlFor={`${id}-email`} className="mb-1.5 block font-medium">
          Email or username
        </label>
        <input
          id={`${id}-email`}
          name="email"
          type="text"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-describedby={showError ? `${id}-error` : undefined}
          className={`${largeInputClass} w-full`}
        />
      </div>
      <div>
        <label htmlFor={`${id}-password`} className="mb-1.5 block font-medium">
          Password
        </label>
        <input
          id={`${id}-password`}
          name="password"
          type="password"
          autoComplete="current-password"
          required
          aria-describedby={showError ? `${id}-error` : undefined}
          className={`${largeInputClass} w-full`}
        />
      </div>
      <Button type="submit" size="lg" disabled={pending} className="w-full">
        {pending ? "Logging in…" : "Log in"}
      </Button>
    </form>
  );
}
