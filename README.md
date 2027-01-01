# Daycraft

[![CI](https://github.com/adityatagwale19/daybook-digital-planner/actions/workflows/ci.yml/badge.svg)](https://github.com/adityatagwale19/daybook-digital-planner/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**Craft the life you envision.** Plan intentionally. Grow consistently. Live fully. One day at a time.

An all-in-one life planner and journal that lives on your device.
Tasks, calendar, habits, money, diary, goals and an AI helper in one place. It works offline, needs no account, and if you do sign in, your data is encrypted before it leaves your phone.

**Live app:** https://adityatagwale19.github.io/daybook-digital-planner/

<p>
  <img src="docs/screenshots/welcome.png" width="200" alt="Welcome screen">
  <img src="docs/screenshots/today.png" width="200" alt="Today page with tasks">
  <img src="docs/screenshots/year-bingo.png" width="200" alt="My year page with a 2027 bingo card">
  <img src="docs/screenshots/break-free.png" width="200" alt="Break free page">
</p>

## Why Daycraft

Most people juggle a to-do app, a habit tracker, a budget sheet, a notes app and a journal. Daycraft puts the whole day in one place: the morning plan, the spending, the workout and the evening diary.

- **Private by default.** Data stays in the browser on your device. No ads, no trackers, no account needed.
- **Works offline.** Install it on your phone or laptop and it opens without a connection.
- **Optional encrypted sync.** Sign in to keep a cloud copy that is encrypted on your device first.
- **Bring your own AI.** Add your own Claude, OpenAI or Gemini key. You choose what it can see; the diary is never sent.
- **Made for India.** Rupees and lakhs, FY 2026-27 income tax, Indian helplines.

## Features

| Area           | What you get                                                                                                       |
| -------------- | ------------------------------------------------------------------------------------------------------------------ |
| Plan           | Today view with Top 3, to-do list with natural-language quick add, board and Eisenhower views, repeating tasks     |
| Calendar       | Day, week and month views, repeating events, time blocks                                                           |
| Habits         | Weekly schedules, streaks, monthly view                                                                            |
| Focus          | Focus timer with session history                                                                                   |
| Money          | Expenses and income, budgets per category, subscriptions, net worth, salary split, 14 calculators, Indian tax help |
| Life           | Diary with moods and voice notes, work log and attendance, meetings, study and learning trackers, fitness plan     |
| Creator & Lead | Content pipeline from idea to posted; team 1:1s and a decision log                                                 |
| Dream          | Goals with steps, vision board, Who I'm becoming (identity, values, affirmations, "Currently")                     |
| My year        | Year in Pixels, new-year reset with a word of the year, year bingo, life wheel, brain dump                         |
| Break free     | A private space to quit a habit: streaks, urge SOS with breathing, quit plan, learn section, Indian helplines      |
| Ask Daycraft   | AI chat with your own key (Claude, OpenAI or Gemini) about your day, week, habits, goals and spending              |
| Everywhere     | Installable app (PWA), Chrome new-tab extension, light and dark themes, 9 accent colours, choose your pages        |

## Privacy and security

- **PIN lock.** The PIN is never stored, only a salted PBKDF2-SHA256 hash (600,000 rounds). Auto-lock and lockout after wrong tries.
- **Private pages.** Break free asks for the PIN again and is never sent to AI.
- **AI key.** Encrypted with a non-exportable browser key and never put in backups.
- **Cloud sync.** End-to-end encrypted (PBKDF2 → AES-256-GCM) with a passphrase that never leaves the device. Row level security on the server.
- **Backups.** One file with everything, which you can restore on any device. Older Daycraft backups, including encrypted ones, can be restored too.

More in [SECURITY.md](SECURITY.md) and [docs/supabase-setup.md](docs/supabase-setup.md).

## Tech stack

- [React 19](https://react.dev) and [TypeScript](https://www.typescriptlang.org), built with [Vite](https://vite.dev)
- [Zustand](https://zustand.docs.pmnd.rs) stores saved to IndexedDB, [zod](https://zod.dev) for importing old data
- Web Crypto API for hashing and encryption
- [Supabase](https://supabase.com) for optional sign-in and encrypted sync
- Vitest and Testing Library (140+ tests), ESLint, Prettier, GitHub Actions for CI and GitHub Pages

## Getting started

You need Node.js 22 or newer.

```bash
git clone https://github.com/adityatagwale19/daybook-digital-planner.git
cd daybook-digital-planner
npm install
npm run dev
```

Open http://localhost:5173.

| Command                   | What it does                                                     |
| ------------------------- | ---------------------------------------------------------------- |
| `npm run dev`             | Start the dev server                                             |
| `npm run check`           | Lint, format check, type check, tests and build: run before a PR |
| `npm run build`           | Build the website into `dist/`                                   |
| `npm run build:extension` | Build the Chrome extension into `dist-extension/`                |
| `npm test`                | Run the tests                                                    |

**Chrome extension:** run `npm run build:extension`, open `chrome://extensions`, turn on Developer mode, choose **Load unpacked** and pick the `dist-extension` folder.

**Accounts (optional):** follow [docs/supabase-setup.md](docs/supabase-setup.md). Without it, Daycraft works fully on the device.

## Project structure

```
src/
  app/         app shell, navigation, routing
  features/    one folder per feature (tasks, habits, money, year, assistant...)
  components/  shared UI pieces
  lib/         storage, crypto, dates, money, theme, PWA helpers
  store/       app settings, profile and security
  styles/      design tokens and global styles
extension/     Chrome extension manifest
supabase/      database schema for sync
docs/          roadmap, setup guides, screenshots
```

## Roadmap

See [docs/roadmap.md](docs/roadmap.md).

## Contributing

Issues and pull requests are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first.

## Security

Found a security problem? Please follow [SECURITY.md](SECURITY.md) instead of opening a public issue.

## License

[MIT](LICENSE) © Aditya Tagwale
