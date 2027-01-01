# Security policy

Daycraft stores personal data (diary entries, money, health notes), so we take security reports seriously.

## Reporting a vulnerability

Please **do not** open a public issue. Instead, use GitHub's
[private vulnerability reporting](https://github.com/adityatagwale19/daybook-digital-planner/security/advisories/new).

Include steps to reproduce, the impact, and any suggested fix. You will get a reply within 7 days.

## Supported versions

Only the latest release receives security fixes.

## How Daycraft protects data

- The PIN is never stored. Only a salted PBKDF2 hash is kept.
- API keys are encrypted with a key derived from the PIN.
- Synced data is encrypted on the device before upload (end-to-end).
- No analytics or tracking scripts are included.
