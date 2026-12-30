export function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable ${name}`);
  return value;
}

/** Every Supabase call gives up after this long, so a stuck connection cannot hold a page open. */
const SUPABASE_TIMEOUT_MS = 6_000;

export const fetchWithTimeout: typeof fetch = (input, init) => {
  const timeout = AbortSignal.timeout(SUPABASE_TIMEOUT_MS);
  return fetch(input, { ...init, signal: init?.signal ? AbortSignal.any([init.signal, timeout]) : timeout });
};

/** Overall limit for auth checks, because the client retries on its own. Null means it ran out. */
export function withDeadline<T>(work: Promise<T>, ms = 10_000): Promise<T | null> {
  let timer: ReturnType<typeof setTimeout>;
  const deadline = new Promise<null>((resolve) => {
    timer = setTimeout(resolve, ms, null);
  });
  return Promise.race([work, deadline]).finally(() => clearTimeout(timer));
}

/** No browser code reads the session, so its cookies stay out of JavaScript's reach. */
export const authCookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
} as const;
