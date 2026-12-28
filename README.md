# Dine

A restaurant's site, with table booking that works: it knows the opening hours, how full the room is, and what to offer instead. In English and Arabic.

**Live:** https://dine-omega.vercel.app

A demo project: the restaurant and its bookings are made up.

## What it does

- **Booking:** type a date and time, and the form moves on by itself. Closed or full? It offers the nearest free times that day
- **No account needed:** what was booked as a guest joins the account later
- **My reservations:** see what is coming up, and cancel it
- **The restaurant's book:** a day to a page, how busy each hour is, and who has sat down. Visitors try it on made-up guests

## How it is built

- React 19, TypeScript, Vite+, Tailwind CSS 4, TanStack Query
- Supabase: Postgres, Row Level Security, Auth. It loads only when a table is looked for
- Sixty seats, two hours a table. Postgres counts who is in the room at every quarter of an hour, one booking at a time, so the last seats can't be sold twice
- Times are the restaurant's own, wherever the guest is
- Works from right to left and left to right, with a keyboard, and with reduced motion

## Run it

```bash
pnpm install
cp .env.example .env   # your own Supabase URL and publishable key
pnpm dev
```

Apply `supabase/migrations` to a Supabase project and expose the `dine` schema in its API settings. To open the real book, add your user's id to `dine.staff`.

The design is a [Frontend Mentor](https://www.frontendmentor.io) challenge. The code is mine.
