import { contractStatus, type ContractStatus } from "@/components/format";

const looks: Record<ContractStatus, { label: string; className: string }> = {
  active: { label: "Active", className: "bg-accent-soft text-accent-strong" },
  upcoming: { label: "Not started", className: "bg-accent-soft text-accent-strong" },
  // Only an estimate from the end date; nothing in the data confirms a recompete.
  soon: { label: "Ending soon: possible recompete", className: "bg-soon-soft text-soon" },
  ended: { label: "Ended", className: "bg-line text-ink" },
};

export function StatusPill({
  startDate,
  endDate,
  today,
}: {
  startDate: string | null;
  endDate: string | null;
  today: string;
}) {
  const status = contractStatus({ startDate, endDate }, today);
  if (!status) return null;
  const { label, className } = looks[status];
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${className}`}>
      {label}
    </span>
  );
}
