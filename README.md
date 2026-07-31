# Creator Outreach Tracker

A personal tracker for daily creator outreach on Instagram DMs and email — built for
running an outreach pipeline that ends in booked calls.

## Features

- **Dashboard** — today's messages sent / responses / calls booked, plus all-time totals
  and response/booking rates.
- **Daily to-do** — for any date, list which creators to reach out to and whether it's a
  first message or a follow-up. Checking an item off logs it as sent outreach automatically.
- **Creators** — every creator you've prospected: Instagram link, follower count,
  engagement rate, niche, a 3-level color rating (high / medium / low interest), and a
  free-form notes section for anything worth remembering.
- **Outreach history** — per creator, log every message sent and mark whether/when they
  responded and whether/when they booked a call.
- **Stats** — full day-by-day breakdown of outreach sent, responses, and calls booked.

All data is stored locally in a SQLite file (`data/outreach.db`), created automatically
on first run.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The database file is created the
first time you start the app and persists between runs (it's gitignored, so it stays
local to your machine).

For production:

```bash
npm run build
npm start
```

## Stack

Next.js (App Router) + TypeScript + Tailwind CSS + SQLite (`better-sqlite3`).
