"use client";

import Form from "next/form";
import { usePathname } from "next/navigation";
import { SearchField } from "@/components/ui/search-field";

/** Hidden on Explore, which has its own search box. */
export function HeaderSearch() {
  const pathname = usePathname();
  if (pathname === "/projects") return null;

  return (
    <Form
      action="/projects"
      role="search"
      className="order-last w-full pb-4 md:order-none md:w-72 md:pb-0 lg:w-96"
    >
      <SearchField name="q" label="Search contracts" placeholder="Search contracts" onBrand />
    </Form>
  );
}
