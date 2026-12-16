# Step 16 • Funding and operating costs

## Antigravity integration task

Read this document and ECONOMICS.md first. Inspect the existing project, tests, routing, CSS, Methodology, Sponsor screen and notebook references. Preserve all unrelated edits. The new code is in web/src/economics. Do not initialize a project or replace the web directory.

1. Render the default CostExplorer component once on Methodology, after the performance results, in an accessible section with id funding-costs. Add an obvious “Explore monthly costs” action from Sponsor that opens Methodology and scrolls to and focuses this section using existing routing. Check navigation, keyboard access and Back. Keep the existing planner as the default page. Avoid nested forms and duplicate controls.
2. Integrate with the app's visual style. Keep the CSS scoped, reuse existing tokens, support 360px, desktop, reduced motion and visible focus. Keep assumptions, units and the shortfall visible. No fundraising claims based on forecasts. No external requests, credentials, persistent state, or reading or writing receipts. Preserve the exact math from model.mjs. Leave optimization, recommendations, sponsor accounting and shared rooms unchanged. Verify the previous storage disclosure in the banner and footer is accurate. If still outdated, use “Simulation only. No real money is transferred. Planner data stays in your browser. Shared challenges use temporary server-side storage. All cases and balances are fictional.”
3. Link ECONOMICS.md from README. Preserve the existing public Kaggle URL. Check the current canonical notebook name. Back up any custom changes and compare them against PawBridge-v6.ipynb. If the repo tracks PawBridge.ipynb, merge the new economics section into that canonical file and keep one tracked notebook. Do not lose any existing custom cells. Inform the owner which notebook to import. Keep the six existing output files untouched. The new fixture and test live at repository root.
4. Adapt the supplied component tests to the existing testing setup if necessary. Add a navigation test and an isolation test. Confirm changing any field leaves planner and challenge state untouched. Run all commands below from project root. Report failures, checks unavailable and changed files. Do not commit, push, deploy, or edit Kaggle automatically.

    node test.mjs
    node check-quotes.mjs
    node test-fair.mjs
    node test-recommend.mjs
    node test-challenge.mjs
    node test-economics.mjs
    npm test --prefix web
    npm run lint --prefix web
    npm run build --prefix web

## Release checks for Munaaf

Test the default RM438 balance, Remove sponsor RM238, Low uptake RM45.50 shortfall and Reset example. Enter 1001 donors and check that results disappear. Confirm unchanged planner receipts and challenge progress. Once tests pass review git status and stage only intended files. Keep Vercel root web. No new services or keys. Verify production after deploying.

Back up the current Kaggle version and import the updated canonical notebook into the same notebook editor. Run all cells and save a full executed version. Suggested description “Monthly operating costs for 1,000 active users, sponsor sensitivity, break-even analysis and 864 browser parity scenarios.” Check the previous six files plus economics-fixtures.json. Download that seventh file, use it in place of the supplied fixture and rerun node test-economics.mjs. Keep this a public notebook update. No competition submission is made here.
