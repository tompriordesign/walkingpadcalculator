# Walking Pad Calculator

[Walking Pad Calculator](https://www.walkingpadcalculator.com/) is a static site for people walking at home. It includes a steps and distance calculator, eight articles and an optional desk-width comparison. All calculations run locally in the browser.

## Deployment

Vercel serves the contents of `dist` at the root of the domain. No build command or third-party scripts are required. Keep the nested article directories intact and serve the supplied sitemap and robots file. The web font licences are in `dist/FONT-LICENSE.txt`.

Test a branch preview before merging into `main`. Check the homepage, the four timing buttons, a direct article URL and the equipment section. Use the previous production deployment for rollback if needed.
