# Poll App

An **Angular** app for creating surveys, voting and reviewing final results. Each browser profile stores its own polls in **IndexedDB**. Tabs on the same origin share updates, while other devices and browser profiles have independent data.

[Live demo](https://christianmulugeta.github.io/Poll_App/)

## Run locally

Use Node.js 24 (24.15 or later in the 24.x series) and npm 11.

```sh
npm ci
npm start
```

Open [localhost:4200](http://localhost:4200/). If PowerShell blocks `npm.ps1`, use `npm.cmd` instead of `npm`.

## Project structure

| Folder | Contents |
| --- | --- |
| `src/app/home/` | Introduction, survey lists and filters |
| `src/app/survey-dialog/` | Survey form and publication confirmation |
| `src/app/survey-detail/` | Voting and results |
| `src/app/polls/` | Data types, validation, storage and demo data |
| `public/icons/` and `public/images/` | Button icons, logos and illustrations |

## Try it in two tabs

The app includes seven sample surveys. **Let’s Plan the Next Team Event Together** starts with 100 sample votes and closes on 25 January 2027 at 10:00 Swiss time. The other surveys use deadlines relative to the first visit or have no deadline.

To try this walkthrough with fresh data, use a new browser profile or start the app on a different port with `npm start -- --port 4301`.

1. Switch between **Active survey** and **Past survey**. Each tab remembers its category filter. **All Surveys** resets the current one.
2. Open **Which team activity should we try?** in two browser tabs. With fresh data the three options have 6, 3 and 1 votes. Choose **Cooking class** in one tab. Both tabs should now show 11 votes.
3. Reload the page. The selection stays marked and the app counts one vote per survey per browser profile.
4. Choose **New survey** and enter a survey name and two to six distinct answers per question. The first question can use the survey name. Add more questions with **Add next question**.
5. Choose **Publish** and close the confirmation to open the new survey. Use the logo to return to **Active survey**.

A single choice saves immediately. For multiple questions or **Allow multiple answers**, select at least one answer per question and then choose **Complete survey**. Each question shows the percentage of selections for each answer. The whole submission counts as one vote.

## Tests and production build

```sh
npm test -- --watch=false
npm run build
```

Tests cover category filters, required fields, voting and deadline boundaries.

GitHub Actions publishes `dist/poll-app/browser/` after tests and a successful build on `main`. The GitHub Pages build uses hash routing so refreshing a survey link works without server rewrites.
