# Step 20 | Automated technical validation

This is an overlay for the Step 19 PawBridge repository. It contains four revised source files, a standalone quality-check folder and a report. The tests do not depend on volunteers, remote browser accounts, credentials or payment providers. No changes are required to the Kaggle notebook, Vercel project settings or web dependencies.

## Install in Antigravity on Windows

1. Open D:\PawBridge and run git status --short. Preserve any work in progress. Compare local changes in the four listed files before replacing them.
2. Extract the archive into a separate folder. Copy STEP20.md, PawBridge-Step20-Report.md and the qa20 folder to the root. Merge the extracted web folder with the existing web folder. Do not delete the rest of web.
3. The four changed files are web/src/App.tsx and web/src/components/{CareGallery,FundingBreakdownChart,ReceiptView}.tsx. The patch changes colors, chart semantics and pet button names. It preserves the allocation and storage models.
4. Open a PowerShell terminal in the repository root. Use Node 24 and npm. If web dependencies are already installed and up to date, skip the first npm ci command. Stop any active dev server before reinstalling its dependencies.

```powershell
cd D:\PawBridge
npm ci --prefix web
npm ci --prefix qa20
node qa20/node_modules/playwright/cli.js install chromium
npm test --prefix qa20
```

The Chromium install downloads a browser once. To use an installed Chrome executable instead, skip the browser install command and set the following in the same PowerShell session before running the test.

```powershell
$env:QA_CHROME = "C:\Program Files\Google\Chrome\Application\chrome.exe"
```

The suite builds the app and uses temporary loopback ports. It does not start the Vite development server. Keep the terminal running until it finishes. Run it on a quiet computer. Headless browsers and simulated mobile throttling can give different scores across machines. The supplied results used Linux, Node 24.24, Playwright 1.56.1 and Chromium 131.0.6778.0 via QA_CHROME. The Windows commands have not been run on a Windows host.

## Read the evidence

- qa20/baseline contains the original Step 19 local production build results. Keep this reference unchanged.
- qa20/evidence contains results for the revised build. A rerun overwrites this folder's measurements and updates the Markdown report. Preserve the supplied ZIP if you want a copy of the original measurements.
- checks.json includes exit codes and compact command logs. build.json lists asset sizes and SHA-256 fingerprints. The existing Python-generated comparison fixtures are read by Node. The suite does not retrain anything.
- browser.json lists each scenario, uncaught errors, HTTP errors, axe findings and checks needing manual review. Home screenshots are named by width. review.png and receipt.png document simulated outcomes.
- lighthouse.json contains selected metrics, findings and warnings from three separate fresh launches. timings.json contains raw optimizer timings. The planner uses a fixed random seed. No API load test was run.
- The competition paragraph in PawBridge-Step20-Report.md refers to this specific revision. Recheck the figures before publishing. Never describe automated actions as participants. Six clean axe scans cannot establish full accessibility compliance.
- npm run quick --prefix qa20 runs build, tests and browser checks without Lighthouse. Only the full suite refreshes the complete report. If any command fails, discard any mixed partial results and use a full successful rerun.
- The existing lint warning concerns an unnecessary escape in web/src/review/screen.mjs. The build also warns about a large JavaScript bundle. Neither prevented the tests from finishing.

## Publish after reviewing changes

```powershell
git status --short
git add STEP20.md PawBridge-Step20-Report.md qa20 web/src/App.tsx web/src/components/CareGallery.tsx web/src/components/FundingBreakdownChart.tsx web/src/components/ReceiptView.tsx
git diff --cached --stat
git commit -m "Step 20: Improve accessibility and add reproducible technical checks"
git push
```

Confirm the staged list excludes node_modules, credentials and personal data. Keep the Vercel root set to web. On the deployed URL use a fresh private profile to check the revised controls and the invoice. Verify the receipt still persists after refresh. The included automation runs locally and cannot verify a future Vercel deployment.

## Demo sequence for the competition

1. Start with the RM20 ceiling and RM20 sponsor pool. Show the default optimizer finishing Luna and Pepper, then the earliest-deadline option finishing Milo.
2. Explain the trade-off between covering two bills and prioritizing tomorrow’s deadline. Avoid any claim that the mathematical objective is a clinical recommendation.
3. Show Milo’s RM35 fictional invoice, RM18 donor share and RM17 match. Confirm the simulation and refresh the receipt.
4. Show the report briefly. Say that you ran eight browser scenarios at four viewport sizes. Distinguish automated software checks from the notebook's simulated allocation experiments. Identify actual donor participation and real-world outcomes as future pilot questions.
