import Link from "next/link";
import { Suspense } from "react";
import { AccountMenu } from "@/components/auth/account-menu";
import { Logo } from "@/components/brand/logo";
import { Skeleton } from "@/components/ui/skeleton";
import { requireTeamMember } from "@/lib/auth";
import { HeaderSearch } from "./header-search";
import { MainNav } from "./main-nav";

export function SiteHeader() {
  return (
    <header className="bg-brand text-on-brand">
      <div className="mx-auto flex min-h-16 w-full max-w-[100rem] flex-wrap items-center gap-x-2 px-4 md:gap-x-8 md:px-6">
        <Link href="/" className="flex h-16 items-center rounded-md outline-on-brand">
          <Logo on="brand" shortOnPhone />
        </Link>
        <Suspense fallback={<div className="mr-auto h-9" />}>
          <MainNav />
        </Suspense>
        <Suspense>
          <HeaderSearch />
        </Suspense>
        <div className="md:order-last">
          <Suspense fallback={<Skeleton className="size-9 rounded-full opacity-20" />}>
            <Account />
          </Suspense>
        </div>
      </div>
    </header>
  );
}

async function Account() {
  const { email } = await requireTeamMember();
  return <AccountMenu email={email} />;
}
