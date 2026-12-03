# Keila Terved Jalad — pedicure studio website

A website for my mom's medical pedicure studio in Keila, Estonia. Clients can look at prices and photos, then book a visit online in about a minute without creating an account. My mom manages everything from a small admin panel: bookings, the price list, and the gallery.

I first built it quickly to get the studio online. Later I rebuilt it properly as a portfolio project, with a calmer design, cleaner code, and a real database setup.

![Home page](.github/screenshots/home.jpg)

## What it does

**For clients**

- Browse services and prices in Estonian (default), English, and Russian.
- Read a page for each treatment (pedicure, medical pedicure, diabetic foot, ingrown nails, nail fungus, corns and calluses) with what happens at the visit, prices and common questions.
- Book online in three steps: pick treatments, pick a free date and time, leave a name, an Estonian phone number and an e-mail. **No registration needed.**
- The booking is remembered on that device, so the client can see it and cancel it later.
- Occupied times update live. Two people can never book the same slot, because the database enforces it.
- Light theme by default with an optional dark one, and it works well on phones.

**For the studio (admin)**

- Sign in with a phone number and password.
- See all bookings, search them, filter upcoming ones, and delete them in bulk.
- Close specific days (holidays, sick days) so nobody can book them online.
- Edit the price list: names in three languages, duration, price, order, and hiding a service.
- Upload photos to the gallery and remove them.
- See registered clients.

| Booking | Price list | Mobile, dark |
| --- | --- | --- |
| ![Booking](.github/screenshots/booking.jpg) | ![Prices](.github/screenshots/prices.jpg) | ![Mobile dark](.github/screenshots/mobile-dark.jpg) |

## Built with

- **React 18 + TypeScript + Vite**
- **Tailwind CSS** with shadcn/ui and Radix components, plus a small motion layer from Framer Motion
- **Supabase**: Postgres, Auth, Storage, and row-level security
- **TanStack Query** for all server data, so there is no global store
- **react-hook-form + zod** for forms
- **i18next** for translations (ET is the default language)
- **Vitest** for unit tests and **GitHub Actions** for CI

## How it's organised

The folders follow the same layout as my other projects. Each feature owns its own data hooks and UI:

```
src/
  app/           entry point, providers, routes, global styles,
                 entry-server.tsx for prerendering
    routes/      one file per page (+ admin/)
  features/      booking, services, gallery, auth, users, home
                 (each has api.ts with React Query hooks + its components)
  components/    shared UI: layout, brand, feedback, ui (shadcn)
  lib/           supabase client, env, formatting, DB types, site config
  i18n/ messages/  i18next setup + et/en/ru translations
scripts/
  prerender.mjs  writes a static html file for every public page
supabase/
  migrations/    the whole database: tables, RLS, triggers, RPC functions
  seed.sql       starting price list
  create-admin.sql  creates the owner's admin account
```

## A few things I'm happy with

- **Booking rules live in the database, not only in the UI.** A trigger checks opening hours, past dates, how far ahead a client can book, and that the services exist. It also limits each client to two upcoming visits and rejects days the studio has closed. A unique index stops double-booking even if two people press the button at the same moment.
- **Guests get no table access at all.** Guest bookings go through a few `SECURITY DEFINER` functions. Creating a booking returns a secret token that is stored in the browser, and only that token can read or cancel the booking. Other people's names and phone numbers are never exposed. The calendar only learns which times are taken. Against spam the function checks the phone number, rejects links, allows three guest bookings a day per network address (stored only as a hash) and caps the total per hour; the form adds a honeypot field and a minimum fill time.
- **Phone sign-in without paying for SMS.** The admin types a phone number, and the app maps it to an internal `<digits>@phone.invalid` login for Supabase password auth.
- **Prerendered pages for SEO.** After the normal Vite build, a second SSR build renders every public page in every language (`/`, `/ru/...`, `/en/...`) to static HTML with its own title, description, canonical and hreflang links. Search engines get the full text without running JavaScript, and visitors see the page before the bundle loads. Current prices are fetched from Supabase at build time. The build also writes `sitemap.xml` and `robots.txt`, and each page carries structured data: LocalBusiness with the price list, Service and BreadcrumbList on treatment pages, FAQPage where there are questions.
- **It works without a backend.** If no Supabase keys are set, the site runs in demo mode with the default price list. That makes it easy to look around after cloning.

## Running it locally

```bash
npm install
npm run dev        # http://localhost:5173
```

That's enough to see the site in demo mode. To make booking and the admin panel work, connect a Supabase project:

1. Create a project at [supabase.com](https://supabase.com).
2. In **SQL Editor**, run these in order:
   - `supabase/migrations/0001_initial_schema.sql`
   - `supabase/seed.sql`
   - `supabase/create-admin.sql`. Fill in the phone number and password inside the editor first, and never commit them.
3. Copy `.env.example` to `.env` and fill in the two values from **Project Settings → API**:
   ```
   VITE_SUPABASE_URL=https://<project>.supabase.co
   VITE_SUPABASE_ANON_KEY=<anon key>
   VITE_SITE_URL=https://your-domain.ee
   ```
4. Optional: if you want e-mail registration with a code, change the **Confirm signup** e-mail template to include `{{ .Token }}`.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | dev server |
| `npm run build` | type-check, production build, then prerender the public pages |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript only |
| `npm test` | unit tests (Vitest) |
| `npm run check` | lint + typecheck + tests in one go |

## Deploying

The site is a static Vite build hosted on Vercel; every push to `main` deploys.

1. Import the repo in Vercel (framework: Vite) and add the environment variables `SUPABASE_URL`, `SUPABASE_ANON_KEY` and, once there is a custom domain, `SITE_URL` (the `VITE_` prefixed names work too).
2. In Supabase → Authentication → URL Configuration set **Site URL** to the production address and add `https://<domain>/**` to the redirect URLs.
3. Free Supabase projects pause after a week without traffic. `.github/workflows/keep-supabase-awake.yml` pings the database every two days; add `SUPABASE_URL` and `SUPABASE_ANON_KEY` as GitHub Actions secrets for it.
