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

## Calendars and offline use

The build writes one `.ics` file per zone, at `<city>/calendar/<zone set>-<day>-<group>.ics`. Subscribed calendars pick up schedule changes after the next deployment. Keep old zone sets in the config for a while after a change, or subscribed addresses stop working.

A service worker in `src/service-worker/` keeps visited sites working offline.

## Deployment

Pushes to `main` deploy to GitHub Pages through `.github/workflows/deploy.yml`. In the repository settings, set **Pages > Build and deployment > Source** to **GitHub Actions** once.

The site is meant to be served as a project page under a custom domain, at `jasonkai.com/city-gc/`. The parent site must not have its own `city-gc` folder.

The workflow sets `BASE_PATH` to the site's path. Build internal links with `resolve` from `$app/paths` so they work under it.

## Adding a city

A city is data in `src/lib/cities/<name>/config.ts`, typed as `City` in `src/lib/cities/types.ts`:

- `timeZone`: decides what day it is.
- `versions`: schedules in date order. Each has `rules` (every N weeks from an `anchor` date, or explicit `dates`), `exceptions` for holidays, and a `zones` name.
- `zoneSets`: the collection days and groups residents choose from, per `zones` name.
- `colours` and `attribution`.
- `lookup` (optional): the city outline (`boundary`), zone boundaries (`areas`) `bounds` that address search tries first and the `country` it stays within, to find a zone from an address or location. Address search uses [Nominatim](https://operations.osmfoundation.org/policies/nominatim/), which allows one request a second across the whole site. The app can only limit each browser tab, so change the provider in `src/lib/geocode.ts` if traffic grows.

Add it to `published` in `src/lib/cities/index.ts`, which `cities.spec.ts` checks. A new kind of stream also needs a name and a one-letter mark in `src/lib/messages.ts`.

`VITE_MOCK_CITY=1 npm run dev` adds a made-up second city, to check shared code against different rules.

## Data attribution

Mississauga collection zone data is published by the Region of Peel, under the [Open Data Licence for The Regional Municipality of Peel](https://data.peelregion.ca/pages/license).
