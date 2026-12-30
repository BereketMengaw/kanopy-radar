import Link from "next/link";
import type { ComponentProps } from "react";

const base =
  "inline-flex items-center justify-center gap-2 font-medium whitespace-nowrap disabled:opacity-60";
const variants = {
  primary: "bg-accent text-on-accent hover:bg-accent-strong",
  secondary: "border border-line bg-surface text-ink hover:bg-canvas",
  /** For dark brand surfaces. */
  onBrand: "bg-on-brand text-brand outline-on-brand hover:bg-on-brand-muted",
};
const sizes = {
  md: "h-9 rounded-md px-3",
  lg: "h-12 rounded-lg px-5 text-base font-semibold",
};

type Look = { variant?: keyof typeof variants; size?: keyof typeof sizes };

export function Button({
  variant = "primary",
  size = "md",
  type = "button",
  className = "",
  ...props
}: ComponentProps<"button"> & Look) {
  return <button type={type} className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props} />;
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className = "",
  ...props
}: ComponentProps<typeof Link> & Look) {
  return <Link className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props} />;
}
