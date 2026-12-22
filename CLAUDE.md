# Project: Campus Spotter

## Overview
A simple, single-page digital bulletin board where students can view and share campus study spots. Anyone can view the list and post a new spot without creating an account.

## Tech Stack
- **Framework:** Next.js (App Router, TypeScript)
- **Styling:** Tailwind CSS only (do not install external UI libraries, icon packs, or component kits)
- **Database:** Supabase (`@supabase/supabase-js`)

## Environment Variables
Expect these two keys in `.env.local`:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

## Database Schema
Table name: `spots`
- `id`: `uuid` (primary key, auto-generated)
- `name`: `text` (required — name of the study spot)
- `wifi_rating`: `int4` (required — integer from 1 to 5)
- `has_outlets`: `boolean` (default `false` — whether power outlets are available)
- `note`: `text` (optional — short note about noise, seating, or coffee)
- `created_at`: `timestamptz` (default `now()`)

Setup SQL (the user runs this in the Supabase SQL Editor):

```sql
create table public.spots (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  wifi_rating int4 not null check (wifi_rating between 1 and 5),
  has_outlets boolean not null default false,
  note text,
  created_at timestamptz not null default now()
);

alter table public.spots enable row level security;

grant select, insert on public.spots to anon;

create policy "Anyone can view spots"
  on public.spots for select to anon using (true);

create policy "Anyone can add spots"
  on public.spots for insert to anon with check (true);
```

## Core Features & Behavior
1. **View Spots (`GET /api/spots`):**
   - Fetch all rows from `spots`, ordered by `created_at` descending (newest first).
   - Display a loading state while fetching and a friendly empty message if no spots exist yet.
2. **Add a Spot (`POST /api/spots`):**
   - Provide a form with inputs for `name`, `wifi_rating` (1–5), `has_outlets` (checkbox), and `note`.
   - Validate on the backend that `name` is non-empty and `wifi_rating` is an integer between 1 and 5; return HTTP 400 with a clear JSON error message if invalid.
   - Upon successful submission, reset the form and immediately show the new spot at the top of the list without requiring a manual page reload.
3. **Error Handling:**
   - Show clear, user-friendly error messages on the page if fetching or submitting fails.

## Strict Boundaries (Do Not Build)
- No authentication, login, signup, or user profiles.
- No editing, deleting, upvoting, comments, maps, or image uploads.
- Do not create extra pages or routes outside of the ones listed below.

## File Structure
Keep the codebase flat and easy to trace:
- `lib/supabase.ts` — Supabase client initialization.
- `app/api/spots/route.ts` — `GET` and `POST` REST API handlers.
- `app/page.tsx` — Single-page UI containing the submission form and study spot feed.

The standard Next.js setup files (such as `app/layout.tsx` and `app/globals.css`) are fine to keep.

## Build Tasks
Do these in order, one per prompt. Check a task off only after its "Done when" test passes.

- [x] **Task 1: Project setup.** Create the Next.js app with TypeScript and Tailwind, without overwriting this file. Install `@supabase/supabase-js`. Make sure `.env.local` is in `.gitignore`.
  - Done when: `npm run dev` shows a page with no errors.
- [x] **Task 2: Database and client.** Ask the user to run the setup SQL and fill in `.env.local`. Create `lib/supabase.ts`.
  - Done when: the user confirms both steps and `npm run build` passes.
- [x] **Task 3: GET API.** Add the `GET` handler in `app/api/spots/route.ts`, with `export const dynamic = 'force-dynamic'`.
  - Done when: visiting `/api/spots` returns a JSON array, newest first.
- [x] **Task 4: POST API.** Add the `POST` handler with validation, returning the new row.
  - Done when: a valid request saves a spot, and a blank name or a rating of 0, 6 or 2.5 returns a 400 with a clear message.
- [x] **Task 5: Spot feed.** Build the list in `app/page.tsx` with loading, empty and error states.
  - Done when: saved spots appear, and each state displays correctly.
- [ ] **Task 6: Add-spot form.** Add the form to `app/page.tsx` with submit and error handling.
  - Done when: a new spot appears at the top without a reload, the form resets, and a failed submit shows an error.
- [ ] **Task 7: Polish and check.** Make the page work well on phones and review it against this file.
  - Done when: `npm run build` passes and nothing from "Do Not Build" exists.

## Agent Workflow Rules
1. Always read this file before starting work.
2. Write clean, straightforward code—avoid unnecessary abstractions, custom hooks, or helper layers.
3. Before creating or editing any files, briefly state your plan and list which files you will touch.
4. Keep changes scoped strictly to the current prompt's task.
5. Do only one build task at a time. When it is finished, say how to test it, then stop and wait.