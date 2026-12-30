/** Server env ALLOWED_EMAILS, comma-separated. Empty or missing means nobody is allowed. */
export function isAllowedEmail(email: string | null | undefined): boolean {
  const wanted = email?.trim().toLowerCase();
  if (!wanted) return false;
  return (process.env.ALLOWED_EMAILS ?? "")
    .split(",")
    .map((entry) => entry.trim().toLowerCase())
    .some((entry) => entry !== "" && entry === wanted);
}
