import type { ReactNode } from "react";
import { CanopyArt } from "@/components/brand/canopy-art";

/** The top of Explore. Search and the quick views go inside it. */
export function BrandBand({ children }: { children?: ReactNode }) {
  return (
    <section className="relative isolate overflow-hidden rounded-2xl bg-brand px-5 py-6 text-on-brand md:px-8 md:py-7">
      <CanopyArt className="absolute right-2 bottom-0 -z-10 h-full w-auto opacity-50 max-lg:hidden" />
      <h1 className="text-2xl leading-tight font-bold tracking-tight md:text-3xl">
        Find your next contract
      </h1>
      <div className="mt-4 min-h-25">{children}</div>
    </section>
  );
}
