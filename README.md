# Daybook

[![CI](https://github.com/adityatagwale19/daybook-digital-planner/actions/workflows/ci.yml/badge.svg)](https://github.com/adityatagwale19/daybook-digital-planner/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

**An all-in-one digital planner that lives on your device.**
Tasks, calendar, habits, money, diary, goals and an AI assistant in one place. It works offline, needs no account, and when you do sign in, your data is encrypted before it leaves your phone.

**Live preview:** https://adityatagwale19.github.io/daybook-digital-planner/

> Status: in active development. The first public release (v1.0) is planned for January 2027.

## Why Daybook

Most people juggle a to-do app, a habit tracker, a budget sheet, a notes app and a journal. Daybook puts the day in one place, so the morning plan, the spending, the workout and the evening diary all live together and can learn from each other.

- **Private by default.** Data is stored on the device. No ads, no tracking.
- **Offline first.** Everything works without a connection.
- **Optional sync.** Sign in to use Daybook on your phone, laptop and browser, with end-to-end encryption.
- **Bring your own AI.** Add your own API key to plan your day, summarise your week or just talk to Daybook. Your diary is never sent unless you allow it.

## Features

| Area       | What you get                                                                                   |
| ---------- | ---------------------------------------------------------------------------------------------- |
| Plan       | Today view, to-do lists, board and Eisenhower views, calendar (day, week, month), focus timer  |
| Habits     | Daily and weekly habits, streaks, water and sleep tracking                                     |
| Money      | Budget, expenses and income, net worth, salary split, loans, 14 calculators, Indian tax helper |
| Life       | Diary with voice notes, fitness plan, study planner, work log and meetings, creator studio     |
| Dream      | Goal map, roadmaps, vision board, affirmations, ideas                                          |
| Break free | A private space to quit a habit: streaks, urge SOS, quit plan and helplines                    |
| Assistant  | Talk to Daybook, daily brief, schedule my day, MCP connections                                 |
| Security   | PIN lock (salted PBKDF2), private pages, encrypted backups                                     |

## Tech stack

- [React](https://react.dev) and [TypeScript](https://www.typescriptlang.org), built with [Vite](https://vite.dev)
- IndexedDB for local storage
- [Supabase](https://supabase.com) for sign-in and encrypted sync
- Web Crypto API for hashing and encryption
- Vitest and Playwright for tests, GitHub Actions for CI

## Getting started

You need Node.js 22 or newer.

```bash
git clone https://github.com/adityatagwale19/daybook-digital-planner.git
cd daybook-digital-planner
npm install
npm run dev
```

Open http://localhost:5173.

| Command             | What it does                        |
| ------------------- | ----------------------------------- |
| `npm run dev`       | Start the dev server                |
| `npm run build`     | Type-check and build for production |
| `npm run preview`   | Preview the production build        |
| `npm run typecheck` | Run the TypeScript compiler only    |

## Project structure

```
src/
  app/         app shell, routing and providers
  features/    one folder per feature (tasks, habits, money...)
  components/  shared UI pieces
  lib/         storage, crypto and helpers
  styles/      design tokens and global styles
docs/          roadmap, architecture and security notes
```

## Roadmap

See [docs/roadmap.md](docs/roadmap.md).

## Contributing

Issues and pull requests are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) first.

## Security

Found a security problem? Please follow [SECURITY.md](SECURITY.md) instead of opening a public issue.

## License

[MIT](LICENSE) © Aditya Tagwale
