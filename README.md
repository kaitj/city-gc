# city-gc

A web app that shows which waste is collected this week (garbage, recycling, organics, yard waste) and the upcoming schedule. It covers Mississauga, Ontario first, and is meant to support other cities.

The project is in early development: the app itself is not built yet.

## Stack

TypeScript 7, Svelte 5, SvelteKit (static site), Tailwind CSS 4 and shadcn-svelte.

## Getting started

You need Node.js 24 and npm.

```sh
npm install
npm run dev
```

## Commands

| Command             | What it does                        |
| ------------------- | ----------------------------------- |
| `npm run dev`       | Start the development server        |
| `npm run build`     | Build the static site into `build/` |
| `npm run preview`   | Serve the production build          |
| `npm run check`     | Type check, including Svelte files  |
| `npm run lint`      | Check formatting                    |
| `npm run format`    | Fix formatting                      |
| `npm run test:unit` | Unit tests (Vitest)                 |
| `npm run test:e2e`  | Browser tests (Playwright)          |

Add UI components with `npx shadcn-svelte@latest add <name>`.

## Deployment

Pushes to `main` deploy to GitHub Pages through `.github/workflows/deploy.yml`. In the repository settings, set **Pages > Build and deployment > Source** to **GitHub Actions** once.

The workflow sets `BASE_PATH` to the site's path. Build internal links with `resolve` from `$app/paths` so they work under it.

## Mississauga schedule data

The schedule is in `src/lib/cities/mississauga/schedule.ts`. Its tests compare it with dates taken from the Region of Peel and Circular Materials collection calendars, saved in `fixtures/official.json`. It covers 2026-01-01 to 2027-09-30, but recycling is only checked for 2026. Recycling dates in 2027 are projected from the alternating pattern and Peel's holiday shifts. The City of Mississauga takes over collection on 2027-10-01.

## Data attribution

Mississauga collection zone data is published by the Region of Peel, under the [Open Data Licence for The Regional Municipality of Peel](https://data.peelregion.ca/pages/license).
