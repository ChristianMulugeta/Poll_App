# Poll App

An **Angular** app for creating surveys, voting and reviewing final results. Each browser profile stores its own polls in **IndexedDB**. Tabs on the same origin share updates, while other devices and browser profiles have independent data.

[Live demo](https://christianmulugeta.github.io/Poll_App/)

## Screenshots

![Poll App home page with the New survey button](docs/screenshots/home.webp)

![Team event poll with 11 votes and a breakdown by activity](docs/screenshots/results.webp)

## Run locally

Use Node.js 24 (24.15 or later in the 24.x series) and npm 11.

```sh
npm ci
npm start
```

Open [localhost:4200](http://localhost:4200/). If PowerShell blocks `npm.ps1`, use `npm.cmd` instead of `npm`.

## Try it in two tabs

On first launch the app seeds six surveys with deadlines relative to that first visit. To try this walkthrough with fresh data, use a new browser profile or start the app on a different port with `npm start -- --port 4301`.

1. Switch between **Active survey** and **Past survey**. Each tab remembers its category filter. **All categories** resets the current one.
2. Open the team event survey in two browser tabs. With fresh data the three options have 6, 3 and 1 votes. Choose **Cooking class** in one tab. Both tabs should now show 11 votes.
3. Reload the page. The selection stays marked and the app counts one vote per survey per browser profile.
4. Choose **New survey**, enter a title and at least two distinct answers, then save. The new survey appears under **Active survey** with zero votes.

## Tests and production build

```sh
npm test -- --watch=false
npm run build
```

Tests cover category filters, required fields, voting and deadline boundaries. The [project plan and acceptance notes](plan.md#abnahmeprotokoll--16122026) document the original requirements in German.

GitHub Actions publishes `dist/poll-app/browser/` after tests and a successful build on `main`. The GitHub Pages build uses hash routing so refreshing a survey link works without server rewrites.
