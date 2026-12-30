"use client";

import { useEffect } from "react";
import { Button } from "./button";
import { Message } from "./message";

export function ErrorState({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div role="alert">
      <Message title="Something went wrong" text="We could not load this page. Please try again.">
        <Button onClick={() => retry()}>Try again</Button>
      </Message>
    </div>
  );
}
