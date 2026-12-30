import { formatDate } from "@/components/format";
import type { DataSource } from "@/types/project";
import { Notice } from "./notice";

interface Status {
  source: DataSource;
  updatedAt: string | null;
}

/** When the data was refreshed, and a clear label when it is only the saved sample. */
export function DataStatus({ source, updatedAt }: Status) {
  return (
    <>
      <LastUpdated source={source} updatedAt={updatedAt} className="mt-1 text-xs text-muted" />
      <SampleNotice source={source} />
    </>
  );
}

export function LastUpdated({ source, updatedAt, className }: Status & { className: string }) {
  return (
    <p className={className}>
      {source === "usaspending" && "Source: USAspending.gov. "}
      Last updated: {updatedAt ? formatDate(updatedAt) : "Not reported"}
    </p>
  );
}

export function SampleNotice({ source }: { source: DataSource }) {
  if (source !== "sample") return null;
  return (
    <Notice title="Sample data">
      The contract database is unavailable. This is a small saved sample and may be out of date.
    </Notice>
  );
}
