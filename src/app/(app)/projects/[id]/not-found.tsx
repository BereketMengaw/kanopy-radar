import { ButtonLink } from "@/components/ui/button";
import { Message } from "@/components/ui/message";

export default function ProjectNotFound() {
  return (
    <Message
      title="Project not found"
      text="This contract is not in our data. It may have been removed, or the link may be incomplete."
    >
      <ButtonLink href="/projects">Go to Explore</ButtonLink>
    </Message>
  );
}
