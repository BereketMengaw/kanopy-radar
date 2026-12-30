import type { ReactNode } from "react";
import { CanopyArt } from "@/components/brand/canopy-art";
import { Logo } from "@/components/brand/logo";

/** Brand panel beside the form; a short banner above it on phones. */
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh grid-rows-[auto_1fr] bg-surface lg:grid-cols-[1.25fr_1fr] lg:grid-rows-1">
      <div className="relative isolate overflow-hidden bg-brand px-6 py-6 text-on-brand md:px-10 lg:flex lg:flex-col lg:p-14">
        <CanopyArt className="absolute bottom-0 -z-10 h-auto max-lg:left-1/3 max-lg:w-full max-lg:opacity-70 lg:inset-x-0 lg:w-full" />
        <Logo on="brand" size="lg" />
        <p className="mt-6 max-w-xs text-2xl leading-tight font-bold tracking-tight text-balance md:max-w-md md:text-3xl lg:mt-14 lg:max-w-2xl lg:text-5xl lg:leading-[1.05] min-[88rem]:text-6xl min-[88rem]:leading-[1.05]">
          See the next contract before it’s up for grabs.
        </p>
        <p className="mt-5 max-w-md text-lg leading-relaxed text-on-brand-muted max-lg:hidden [@media(max-height:50rem)]:hidden">
          US government software contracts in one place, with the ones ending soon up front.
        </p>
      </div>
      <main className="flex flex-col justify-center px-6 py-8 max-lg:justify-start md:px-10 lg:p-14">
        <div className="mx-auto w-full max-w-sm">{children}</div>
      </main>
    </div>
  );
}
