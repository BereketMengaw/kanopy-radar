import { formatTimeLeft, isEndingSoon } from "@/components/format";
import { Reported } from "@/components/ui/reported";

export function TimeLeft({ endDate, today }: { endDate: string | null; today: string }) {
  if (!endDate) return <Reported>{null}</Reported>;
  return (
    <span className={isEndingSoon(endDate, today) ? "font-medium text-soon" : undefined}>
      {formatTimeLeft(endDate, today)}
    </span>
  );
}
