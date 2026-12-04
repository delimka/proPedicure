# Keila Terved Jalad

Website for my mom's pedicure studio in Keila, Estonia. Live at **[propedicure.ee](https://propedicure.ee)**.

People come here to check prices, look at the work, and book a visit. Booking takes about a minute and doesn't need an account: pick a treatment, pick a free time, leave a phone number. My mom runs the rest from a small admin panel: she sees the bookings, closes days when she's away, changes prices and uploads photos.

The first version was something I put together in a hurry just to get the studio online. This one is a full rewrite: new design, proper database rules, three languages and prerendered pages so Google can actually read them.

![Home page](.github/screenshots/home.jpg)

## The site

The site is in Estonian by default, with English and Russian versions (`/en/...`, `/ru/...`). There is a light theme and a dark one, and the mobile layout got as much attention as the desktop one.

| Services | Booking |
| --- | --- |
| ![Services](.github/screenshots/services.jpg) | ![Booking](.github/screenshots/booking.jpg) |
| **Gallery** | **On a phone** |
| ![Gallery](.github/screenshots/gallery.jpg) | <img src=".github/screenshots/mobile-home.jpg" alt="Mobile" width="260"> <img src=".github/screenshots/mobile-dark.jpg" alt="Mobile, dark theme" width="260"> |

What a visitor can do:

- look through the services and the price list;
- read a separate page for each treatment (classic pedicure, medical pedicure, diabetic foot, ingrown nails, nail fungus, corns and calluses) with what happens during the visit and answers to common questions;
- book a time without registering. Taken times disappear from the calendar right away, and the booking is remembered on that device so it can be cancelled later;
- call or message on WhatsApp straight from the page.

## The admin panel

Only the studio account can open `/admin`. You sign in with a phone number and password.

**Bookings.** Every visit in one table: search by name, phone or e-mail, show only upcoming ones, select several and delete them.

![Admin: bookings](.github/screenshots/admin-bookings.jpg)

**Closed days.** A calendar where one click closes a day (holiday, sick day, training) so nobody can book it online. The small numbers show how many bookings a day already has.

![Admin: closed days](.github/screenshots/admin-closed-days.jpg)

**Services and prices.** Add, edit, hide or delete a service. Each one has a name in three languages, a duration and a price. Changes show up on the site and in the booking form immediately.

![Admin: services](.github/screenshots/admin-services.jpg)

| Gallery | Clients |
| --- | --- |
| ![Admin: gallery](.github/screenshots/admin-gallery.jpg) | ![Admin: clients](.github/screenshots/admin-clients.jpg) |

Photos are dragged into the gallery page, compressed in the browser and uploaded to Supabase Storage. The clients page lists people who did register.

The names and phone numbers in these screenshots are made up.

## Stack

- React 18, TypeScript, Vite
- Tailwind CSS, shadcn/ui (Radix), a bit of Framer Motion
- Supabase: Postgres, Auth, Storage, row-level security
- TanStack Query for everything that comes from the server
- react-hook-form + zod for forms
- i18next for the three languages
- Vitest, GitHub Actions, hosted on Vercel

## Running it locally

You need Node 20 or newer.

```bash
npm install
npm run dev
```

Open http://localhost:5173. Without any keys the site runs in demo mode: the pages and the default price list work, but booking and the admin panel need a database.

### Connecting Supabase

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run these files in this order:
   1. `supabase/migrations/0001_initial_schema.sql`
   2. `supabase/migrations/0002_closed_days_and_spam_limits.sql`
   3. `supabase/seed.sql` (the starting price list)
   4. `supabase/create-admin.sql` (put your phone number and password into it in the editor, not in the file you commit)
3. Copy `.env.example` to `.env` and fill it in. The URL and the anon key are under **Project Settings → API**:
   ```
   VITE_SUPABASE_URL=https://<project>.supabase.co
   VITE_SUPABASE_ANON_KEY=<anon key>
   VITE_SITE_URL=http://localhost:5173
   ```
4. Restart `npm run dev`, go to `/login` and sign in with the phone number from step 2.

Heads-up: if your `.env` points at a real project, any booking you make locally lands in the real calendar.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | dev server |
| `npm run build` | type check, build, then prerender every public page |
| `npm run preview` | serve the built site |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript only |
| `npm test` | unit tests |
| `npm run check` | lint, types and tests together |

## How the code is laid out

```
src/
  app/          entry, providers, router, one file per page in routes/
  features/     booking, services, gallery, auth, users, home
                each one keeps its own api.ts (React Query hooks) and components
  components/   shared UI: layout, brand, ui (shadcn) and so on
  lib/          supabase client, env, formatting, site config
  messages/     et / en / ru translations
scripts/
  prerender.mjs renders static HTML for every page in every language
supabase/
  migrations/   tables, RLS policies, triggers, RPC functions
```

## Some things worth mentioning

**The database checks bookings, not just the form.** A trigger rejects bookings in the past, outside opening hours, too far ahead or on a closed day, and keeps one person to two upcoming visits. A unique index makes double-booking impossible even if two people press the button at the same second.

**Guests can't read the bookings table.** Booking without an account goes through a few `SECURITY DEFINER` functions. Creating a booking returns a random token that stays in the browser, and only that token can view or cancel it. The calendar only learns which times are taken, never who took them. Against spam there's a phone number check, a limit per network address (stored as a hash) and per hour, a honeypot field and a minimum time to fill in the form.

**Signing in with a phone number, without paying for SMS.** The phone number is turned into an internal `<digits>@phone.invalid` login and Supabase's normal password auth does the rest.

**Pages are prerendered.** After the regular build, a second SSR build renders every public page in all three languages to plain HTML with its own title, description, canonical and hreflang tags. Prices are pulled from Supabase at build time. The build also writes `sitemap.xml`, `robots.txt` and structured data (LocalBusiness, Service, FAQPage, BreadcrumbList).

## Deploying

Every push to `main` deploys to Vercel.

1. Import the repo in Vercel (framework: Vite) and add `SUPABASE_URL`, `SUPABASE_ANON_KEY` and `SITE_URL`. Names with the `VITE_` prefix work too.
2. In Supabase under **Authentication → URL Configuration**, set the Site URL to the real domain and add `https://<domain>/**` to the redirect URLs.
3. Free Supabase projects go to sleep after a week without requests. `.github/workflows/keep-supabase-awake.yml` pings the database every two days. It needs `SUPABASE_URL` and `SUPABASE_ANON_KEY` as GitHub Actions secrets.
