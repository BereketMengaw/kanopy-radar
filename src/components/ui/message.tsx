import type { ReactNode } from "react";

/** Centred message for empty, error and not-found states. */
export function Message({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children?: ReactNode;
}) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-20 text-center">
      <h2 className="text-base font-semibold">{title}</h2>
      <p className="mt-2 text-muted">{text}</p>
      {children && <div className="mt-6 flex gap-3">{children}</div>}
    </div>
  );
}
