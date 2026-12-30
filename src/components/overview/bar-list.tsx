import Link from "next/link";
import { formatMoney, pluralize, vendorName } from "@/components/format";
import { Progress } from "@/components/ui/progress";
import type { FacetOption } from "@/types/project";

export function BarList({
  options,
  hrefFor,
  vendors = false,
}: {
  options: FacetOption[];
  hrefFor: (name: string) => string;
  /** Vendor names arrive in capitals and are shown in readable casing. */
  vendors?: boolean;
}) {
  if (options.length === 0) return <p className="text-muted">Nothing to show yet.</p>;
  const largest = Math.max(...options.map((option) => option.value), 1);

  return (
    <ul className="-my-2.5">
      {options.map(({ name, count, value }) => (
        <li key={name}>
          <Link href={hrefFor(name)} className="group block py-2.5">
            <span className="flex items-baseline justify-between gap-4">
              <span title={name} className="truncate font-medium group-hover:text-accent group-hover:underline">
                {vendors ? vendorName(name) : name}
              </span>
              <span className="shrink-0 tabular-nums">
                {formatMoney(value)}
                <span className="ml-2 text-xs text-muted max-sm:hidden lg:max-xl:hidden">{pluralize(count, "contract")}</span>
              </span>
            </span>
            <span className="mt-2 block">
              <Progress percent={(value / largest) * 100} />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
