"use client";

import "./globals.css";
import { ErrorState } from "@/components/ui/error-state";

export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body className="font-sans text-sm">
        <title>Something went wrong | Kanopy Radar</title>
        <main>
          <ErrorState error={error} retry={retry} />
        </main>
      </body>
    </html>
  );
}
