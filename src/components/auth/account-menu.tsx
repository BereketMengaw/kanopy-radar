"use client";

import { Button } from "@/components/ui/button";
import { ChevronDownIcon } from "@/components/ui/icons";
import { Popover } from "@/components/ui/popover";
import { signOut } from "@/lib/auth-actions";

export function AccountMenu({ email }: { email: string }) {
  return (
    <Popover
      label="Account"
      align="right"
      trigger={
        <>
          <span className="flex size-8 items-center justify-center rounded-full bg-on-brand text-sm font-bold text-brand uppercase">
            {email[0]}
          </span>
          <span className="max-md:hidden">
            <ChevronDownIcon />
          </span>
        </>
      }
      buttonClassName="flex h-10 items-center gap-1.5 rounded-full p-1 text-on-brand-muted outline-on-brand transition-colors hover:bg-brand-raised hover:text-on-brand md:pr-2.5"
    >
      {() => (
        <>
          <p className="text-xs text-muted">Logged in as</p>
          <p className="mt-0.5 font-medium break-all text-ink">{email}</p>
          <form action={signOut} className="mt-4">
            <Button type="submit" variant="secondary" className="w-full">
              Log out
            </Button>
          </form>
        </>
      )}
    </Popover>
  );
}
