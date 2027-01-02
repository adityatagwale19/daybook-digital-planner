<p align="center">
  <img src="public/favicon.svg" width="88" height="88" alt="Daycraft logo: a lime sun rising over ruled notebook lines">
</p>

<h1 align="center">Daycraft</h1>

<p align="center">
  <strong>Craft the life you envision.</strong><br>
  Plan intentionally. Grow consistently. Live fully. One day at a time.
</p>

<p align="center">
  <a href="https://adityatagwale19.github.io/daybook-digital-planner/">Website</a> ·
  <a href="https://adityatagwale19.github.io/daybook-digital-planner/app/">Open the app</a> ·
  <a href="https://github.com/adityatagwale19/daybook-digital-planner/releases/latest">Chrome extension</a>
</p>

<p align="center">
  <a href="https://github.com/adityatagwale19/daybook-digital-planner/actions/workflows/ci.yml"><img src="https://github.com/adityatagwale19/daybook-digital-planner/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="License: MIT"></a>
</p>

Daycraft is a free planner and journal that keeps your tasks, habits, calendar, money, diary and goals in one private notebook on your device. It works offline, needs no account, and the diary is never sent to AI.

<p align="center">
  <img src="docs/screenshots/laptop-today.webp" width="780" alt="Daycraft Today page on a laptop: greeting, the next task, the day's manifesto line and day score">
</p>

<p align="center">
  <img src="docs/screenshots/dark-today.webp" width="180" alt="Today page in dark mode">
  <img src="docs/screenshots/dark-manifesto.webp" width="180" alt="My manifesto page with numbered lines">
  <img src="docs/screenshots/habits.webp" width="180" alt="Habits page with a growing garden and weekly streaks">
  <img src="docs/screenshots/money.webp" width="180" alt="Money page with spending, earnings and savings for the month">
</p>

## Why Daycraft

Most people juggle a to-do app, a habit tracker, a budget sheet, a notes app and a journal. Daycraft puts the whole day in one notebook: the morning plan, the focus time, the spending and the evening diary.

- **Private by default.** Everything is saved in your browser, on your device. No account, no ads, no trackers.
- **Built around a real day.** Start with your manifesto and top three, work with a focus timer, close the day with habits and a diary.
- **Works offline.** Install it on your phone or laptop and it opens without a connection.
- **Optional encrypted sync.** Sign in to keep a cloud copy that is encrypted on your device first.
- **Your data is yours.** Export one backup file, or single pages as CSV and calendar files.
- **Made for India.** Rupees and lakhs, FY 2026-27 income tax help, festivals and vrats in Marathi, Indian helplines.

## Features

| Area       | What you get                                                                                                                   |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Today      | The next task to do, top three, day score, today's manifesto line, cards you can reorder and space out                         |
| Plan       | To-do with quick add (“Call Mom 6pm”), list, board and priority matrix, repeating tasks, lists, timeline                       |
| Calendar   | Day, week and month views, repeating events, birthdays, festivals and vrats in Marathi                                         |
| Reminders  | Reminders at set times, with ready-made presets                                                                                |
| Focus      | Focus timer with calm sounds, session history, and techniques like the two-minute rule and “just five minutes”                 |
| Habits     | Weekly schedules, streaks that forgive a missed day, a garden that grows as you keep them                                      |
| Grow       | Goals with steps, roadmaps to learn anything level by level with XP, study timetable, insights from your own entries           |
| Clarity    | Guided questions for when you feel stuck or confused                                                                           |
| Money      | Expenses and income, budgets, savings challenges with charts, renewals, lent and borrowed, net worth, calculators, tax help    |
| Life       | Diary with moods and voice notes, work log and meetings, fitness, books, self care                                             |
| Dream      | Vision board canvas with photos, words and stickers, daily manifesto to read and memorise, My year with a 9 × 9 plan grid      |
| Break free | A private space to quit a habit: streaks, urge SOS with breathing, quit plan, Indian helplines                                 |
| Writing    | Ask Daycraft: AI chat and writing tools with your own Claude, OpenAI or Gemini key                                             |
| Anywhere   | Search everything with <kbd>/</kbd>, import and export on every page, light and dark themes, accent colours, choose your pages |
| Platforms  | Website, installable app on phone and laptop (PWA), Chrome extension that shows your day on every new tab                      |

## Privacy and security

- **Your device first.** Data is kept in IndexedDB in your browser. Nothing leaves unless you turn on sync.
- **PIN lock.** The PIN is never stored, only a salted PBKDF2-SHA256 hash (600,000 rounds). Auto-lock, and lockout after wrong tries. Single pages can be locked too.
- **AI stays optional.** It is off until you add your own key, you choose what it can see, and the diary and Break free are never sent.
- **AI key.** Encrypted with a non-exportable browser key and never put in backups.
- **Cloud sync.** End-to-end encrypted (PBKDF2 → AES-256-GCM) with a passphrase that never leaves the device. Row level security on the server. The app only ever uses the public anon key.
- **Backups.** One file with everything that you can restore on any device. Backups from the older Daybook version restore too.

More in [SECURITY.md](SECURITY.md) and [docs/supabase-setup.md](docs/supabase-setup.md).

## Install

| Where             | How                                                                                                                                                                                                                    |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Any browser       | [Open the app](https://adityatagwale19.github.io/daybook-digital-planner/app/). Nothing to download.                                                                                                                   |
| Android or iPhone | Open the app in Chrome or Safari and choose **Add to Home screen**.                                                                                                                                                    |
| Laptop            | In Chrome or Edge, click the install icon in the address bar.                                                                                                                                                          |
| Chrome new tab    | Download the extension zip from [Releases](https://github.com/adityatagwale19/daybook-digital-planner/releases/latest), unzip it, open `chrome://extensions`, turn on **Developer mode** and choose **Load unpacked**. |

## Tech stack

- [React 19](https://react.dev) and [TypeScript](https://www.typescriptlang.org), built with [Vite](https://vite.dev)
- [Zustand](https://zustand.docs.pmnd.rs) stores saved to IndexedDB, [zod](https://zod.dev) for importing old data
- Web Crypto API for hashing and encryption
- [Supabase](https://supabase.com) for optional sign-in and encrypted sync
- A plain HTML and CSS website in `site/`, with a small TypeScript file for its live demos (the quick-add demo runs the app's own parser)
- Vitest and Testing Library (200+ tests), ESLint, Prettier, GitHub Actions for CI and GitHub Pages

## Getting started

You need Node.js 22 or newer.

```bash
git clone https://github.com/adityatagwale19/daybook-digital-planner.git
cd daybook-digital-planner
npm install
npm run dev
```

Open http://localhost:5173 for the app.

| Command                   | What it does                                                         |
| ------------------------- | -------------------------------------------------------------------- |
| `npm run dev`             | Start the app's dev server                                           |
| `npm run check`           | Lint, format check, type check, tests and build: run before a PR     |
| `npm run build`           | Build the app into `dist/`                                           |
| `npm run build:pages`     | Build the website and app together into `dist-pages/` (app at /app/) |
| `npm run build:extension` | Build the Chrome extension into `dist-extension/`                    |
| `npm test`                | Run the tests                                                        |

To see sample data while developing, start with `VITE_DEMO=1 npm run dev`.

To preview the website, run `npm run build:pages` and serve the `dist-pages` folder, for example with `npx serve dist-pages`.

**Accounts (optional):** follow [docs/supabase-setup.md](docs/supabase-setup.md). Without it, Daycraft works fully on the device.

## Project structure

```
site/          the website: index.html, styles.css, images
src/
  app/         app shell, navigation, routing
  features/    one folder per feature (today, tasks, habits, money, manifesto, roadmaps...)
  components/  shared UI pieces
  lib/         storage, crypto, dates, files, money, theme, PWA helpers
  store/       app settings, profile and security
  styles/      design tokens and global styles
extension/     Chrome extension manifest
scripts/       build helpers for the website and the extension
supabase/      database schema for sync
docs/          roadmap, setup guides, screenshots
```

## Deploying

Every push to `main` runs the checks and deploys to GitHub Pages: the website at the root and the app at `/app/`. Links to the old address (for example `…/#/today`) and apps installed before the move are forwarded to `/app/` automatically, and saved data stays because it is the same site.

To turn on sign-in, add the repository variables `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (the public anon key only, never the `service_role` key).

## Roadmap

See [docs/roadmap.md](docs/roadmap.md).

## Contributing

Issues and pull requests are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first.

## Security

Found a security problem? Please follow [SECURITY.md](SECURITY.md) instead of opening a public issue.

## License

[MIT](LICENSE) © Aditya Tagwale
