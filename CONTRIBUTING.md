# Contributing to Daycraft

Thanks for taking the time to help.

## Setup

1. Fork the repo and clone your fork.
2. Run `npm install`, then `npm run dev`.
3. Create a branch: `git checkout -b feat/short-description`.

## Before you open a pull request

- `npm run lint`, `npm run typecheck` and `npm test` should all pass.
- Keep pull requests small and focused on one change.
- Add or update tests when you change behaviour.
- Check the UI at phone width (390px) and desktop width.

## Commit messages

We use [Conventional Commits](https://www.conventionalcommits.org):

```
feat(tasks): add recurring tasks
fix(calendar): show events that end after midnight
docs: explain the backup format
```

Common types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`, `ci`.

## Code style

- Prefer small components and plain functions.
- Name things for what they mean to the user (`dueToday`, not `filtered2`).
- Keep each feature inside `src/features/<name>`.
- Never log or send personal data. Privacy is a feature.
