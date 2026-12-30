# Walking Pad Calculator

[Walking Pad Calculator](https://www.walkingpadcalculator.com/) is a static UK guide to walking at home. Calculations and guide searches run in the browser.

## Editing

Edit articles in `editorial/guides.json` and page templates in `editorial/build.cjs`. The homepage and browser assets live in `dist`. Run `node editorial/build.cjs` from the repository root to refresh the notes, index, printable catalogue, privacy page and sitemap. Run `node editorial/test.cjs` with Node 22 or newer to check the calculators, data, navigation and pages.

The four A4 PDFs and JPEG previews are checked in. To regenerate them on macOS see the dependencies in `editorial/printables.py`. Run the Python script before the Node build to refresh file sizes.

## Deployment

Vercel publishes the committed contents of `dist` as a static site with no build step. Push a preview branch, check the Vercel result and merge into main for production. Check the public pages, PDF responses and sitemap afterwards.

## Web analytics

Vercel Web Analytics is enabled for the production hostname through `dist/stats.js`. The integration allows pageviews only, drops query strings and fragments, and respects Do Not Track and Global Privacy Control. It sends no search terms, form values or click events. When changing this setting, update the static privacy notice in `editorial/build.cjs` and rerun the build and tests.
