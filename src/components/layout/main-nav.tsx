"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CompassIcon, GridIcon } from "@/components/ui/icons";

const links = [
  { href: "/", label: "Overview", Icon: GridIcon },
  { href: "/projects", label: "Explore", Icon: CompassIcon },
];

export function MainNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Main" className="mr-auto flex md:gap-1">
      {links.map(({ href, label, Icon }) => {
        const inSection = href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={pathname === href ? "page" : undefined}
            className={`flex h-9 items-center gap-2 rounded-full px-2.5 text-sm font-medium outline-on-brand transition-colors md:px-4 ${
              inSection
                ? "bg-surface text-ink"
                : "text-on-brand-muted hover:bg-brand-raised hover:text-on-brand"
            }`}
          >
            <Icon className="size-4 max-md:hidden" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
