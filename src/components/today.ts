import { io } from "next/cache";

/**
 * Today as YYYY-MM-DD in UTC. Read once on the server and passed down as a
 * string, so the browser never works out a different "today" while hydrating.
 */
export async function getToday(): Promise<string> {
  await io();
  return new Date().toISOString().slice(0, 10);
}
