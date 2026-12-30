# Walking Pad Calculator

[Walking Pad Calculator](https://www.walkingpadcalculator.com/) is a static UK guide to walking at home. Calculations and guide searches run in the browser.

## Editing

Edit articles in `editorial/guides.json` and page templates in `editorial/build.cjs`. The homepage and browser assets live in `dist`. Run `node editorial/build.cjs` from the repository root to refresh the notes, index, printable catalogue, privacy page, walking tools and sitemap. Run `npm test` with Node 22 or newer to check the calculators, data, navigation and pages.

The directory and related article links come from `editorial/tools.cjs`. The weekly planner, break timer and two calculators use templates in `editorial/week.cjs`, `editorial/timer.cjs` and `editorial/measure.cjs` with matching scripts and styles in `dist`. The planner saves only when requested, under `wpc-week-v1` in local storage. It discards the saved copy when next opened in a new UK week. The step length calculator passes whole centimetres in session storage, removed on arrival at the homepage.

The four A4 PDFs and JPEG previews are checked in. To regenerate them on macOS see the dependencies in `editorial/printables.py`. Run the Python script before the Node build to refresh file sizes.

## Deployment

Vercel serves the committed contents of `dist` and runs the write-only counter in `api/usage.js`. The private store uses Vercel Blob and the project’s native OIDC connection. Do not put access keys, exports or live reports in the repository. Run `npm ci` and `npm test` from the repository root before deployment. Use a preview branch before promoting to main. Local development and previews do not record actions.

## Statistics

Page visits appear in Vercel Web Analytics. The public site sends no query strings, form values or search terms to the action counter. Both systems honour Global Privacy Control, Do Not Track and the footer control. For statistics a browser records only the UK date of the last counted use and any opt-out setting.

In the Vercel project, open Storage, walking-pad-usage, Manage Blobs. Download `walking-report.html` and open it locally in a browser for a snapshot. Download a fresh copy for new totals. Only the Vercel project team should have access to this report. It contains daily totals and is trimmed to 90 days on each update. The underlying counter does not log IPs or assign visitor IDs.

A calculator use is the first duration selection, valid input change, listed cost selection or applied day plan in a browser on a UK date, across all calculators including the podcast and step length tools. The weekly log and the break timer have page views only. A page load or switching between tabs alone does not count. The estimate can overcount people using multiple devices, private windows or disabled storage. Preview and download clicks count independently, including repeat clicks. Direct PDF URLs and completed saves are not measured. Blockers, opt-outs, connectivity and service limits can reduce counts.

Each counted action normally costs one private read and one write. Monitor the team’s Blob allowance. The site and PDFs continue to work if reporting pauses. The owner can turn off counters independently by removing the event listeners in `dist/stats.js` and updating the notice in `editorial/build.cjs`.
