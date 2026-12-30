# Kanopy Radar

An internal web app for finding US government software contracts worth pursuing, especially the ones ending soon.

## What it does

- **Overview:** what needs attention, when contracts end, and the top agencies and vendors.
- **Explore:** search, filters, quick views and a preview for each result.
- **Project page:** time and money progress, funding history, key facts and similar contracts.
- **Team access only:** email and password login, limited to an allowlist. There is no public signup.

## Data

Contracts come from the public [USAspending.gov](https://www.usaspending.gov) API: software and computer services contracts of $10M or more with activity in the last 12 months. They are stored in Supabase so search is fast. Each project page also loads live details from the source.

A GitHub Actions job (`.github/workflows/refresh-data.yml`) checks for new data once a day. If a refresh fails, the existing data stays in place.

An "ending soon" contract is labelled a *possible* recompete. The source does not confirm new bids.

## Access

- The user is verified with the auth server, and the allowlist is checked on the server, for every page and every data read.
- An empty allowlist lets nobody in.
- Tables and functions are closed to anonymous and logged-in database roles, so a valid login alone cannot read data directly.

## Stack

Next.js, TypeScript, Tailwind CSS, Supabase (Postgres and Auth), Netlify.

## Run it locally

Needs Node 24 and a Supabase project.

1. `npm install`
2. Copy `.env.example` to `.env.local` and fill it in.
3. Apply the files in `supabase/migrations` to your project.
4. Load the contracts: `node --env-file=.env.local scripts/ingest.mjs`
5. `npm run dev`

To add a team member, create their user in Supabase and add their email to `ALLOWED_EMAILS`.

## Where things are

| Path | What it holds |
|---|---|
| `src/app` | Pages |
| `src/app/theme.css` | Every colour in the app |
| `src/components` | UI, grouped by feature |
| `src/lib` | Data, search, login and access checks |
| `src/types/project.ts` | Types shared by the UI and the data layer |
| `scripts` | Data refresh and test users |
| `supabase/migrations` | Database tables and functions |
