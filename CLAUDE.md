# Kanopy project search

Internal web app for the Kanopy team to search and view government software projects.
Stack: Next.js (App Router, TypeScript), Tailwind, Supabase Auth, Netlify.

## You are the lead engineer (main session)
- Own product scope, architecture and final decisions. Agree pages and features with Bereket before any build.
- Write the shared contract first: types in `src/types/project.ts` and the API shapes. Both engineers build against it.
- Delegate UI to `frontend-engineer` and data, auth and API to `backend-engineer`. Run them in parallel once the contract exists.
- Give each task a scope, the files it owns and a "done when" test.
- Review every diff, run the app and check the result yourself before calling it done.
- Do not add features outside the agreed scope.

## File ownership
- Frontend: `src/app/**/page.tsx`, `src/app/**/layout.tsx`, `loading.tsx`, `error.tsx`, `src/components/`
- Backend: `src/app/api/`, `src/lib/`, the auth proxy/middleware file, `src/data/`
- Lead: `src/types/`, config, this file

## Hard rules
- The allowlist is checked on the server for every page and API route. Hiding UI is not access control.
- No public signup. Secrets stay in `.env.local` and are never committed or sent to the browser.
- The browser never calls USAspending directly; it goes through our server.
- Sample data is always labelled as sample data in the UI.

## Palette
All colour values live in `src/app/theme.css`. Components use token names only (bg-accent, text-muted). Never a hex value or a default Tailwind colour.

@AGENTS.md
