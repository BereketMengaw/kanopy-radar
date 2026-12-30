import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";
import { Message } from "@/components/ui/message";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main>
      <Message title="Page not found" text="This address does not match any page.">
        <ButtonLink href="/">Go to Overview</ButtonLink>
      </Message>
    </main>
  );
}
