/**
 * Creates (or resets) the two test accounts used to check access control.
 *   node --env-file=.env.local scripts/create-test-users.mjs
 */
import { createClient } from "@supabase/supabase-js";

const env = (name) => {
  if (!process.env[name]) throw new Error(`${name} is not set`);
  return process.env[name];
};
const { auth } = createClient(env("SUPABASE_URL"), env("SUPABASE_SECRET_KEY"), {
  auth: { persistSession: false, autoRefreshToken: false },
  global: { fetch: (url, init) => fetch(url, { ...init, signal: AbortSignal.timeout(20_000) }) },
});

const users = [
  { email: "reviewer@example.com", password: env("TEST_REVIEWER_PASSWORD") },
  { email: "outsider@example.com", password: env("TEST_OUTSIDER_PASSWORD") },
];

const { data, error } = await auth.admin.listUsers({ perPage: 1000 });
if (error) throw error;
for (const user of users) {
  const existing = data.users.find(({ email }) => email === user.email);
  const result = existing
    ? await auth.admin.updateUserById(existing.id, { password: user.password })
    : await auth.admin.createUser({ ...user, email_confirm: true });
  if (result.error) throw result.error;
  console.log(`${existing ? "updated" : "created"} ${user.email}`);
}
