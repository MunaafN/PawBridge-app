# Step 21 | Faster first load

This update is for the verified Step 20 repository. It preserves the simulated gift calculations, case data, notebook and Vercel configuration. The public app changes after you merge and deploy the files.

## Apply on Windows

1. Open the existing project in Antigravity. Run the first two commands. Save any local work before replacing files.
2. Extract the ZIP to a separate folder. Copy STEP21.md and qa21 to the project root. Merge the extracted web folder into the existing web folder. Keep the existing public images and all unrelated files. Compare any locally changed files before replacing them.
3. Check that web/src/components/DeferredViews.tsx and both web/src/assets/care-*.webp files exist. Do not place a second web directory inside web.
4. The app needs no new dependencies. The separate QA folder has its own lockfile. Use Node 24 and npm. If the app dependencies are missing, run npm ci --prefix web first.

PowerShell commands for checking the working directory

```powershell
cd D:\PawBridge
git status --short
```

Install and test

```powershell
npm ci --prefix qa21
node qa21/node_modules/playwright/cli.js install chromium
npm test --prefix qa21
```

The browser download can be skipped if the matching Playwright browser is already installed. To use a local Chrome executable, set $env:QA_CHROME to its full path in the same PowerShell window. Running the full tests uses local temporary ports. No Vite dev server or real payment details are required.

For a shorter pass without Lighthouse use npm run quick --prefix qa21. Run the full suite to produce your local qa21/evidence/summary.md. Keep your computer free of other heavy workloads during measurements. A different browser, CPU or OS can change performance scores. Do not edit measurements to match another machine.

## Review before pushing

If localhost is open, refresh the existing tab. Otherwise run npm run dev --prefix web once. Check the home gallery, scroll down to the chart, open Sponsor and Explore monthly costs, and check the Methodology links. The chart loads as you approach it. If a download fails, the comparison cards still show the figures. The navigation remains available.

```powershell
git status --short
git add STEP21.md qa21 web/src/App.tsx web/src/App.test.tsx web/src/components/DeferredViews.tsx web/src/components/care.css web/src/assets/care-small.webp web/src/assets/care-retina.webp
git diff --cached --stat
git commit -m "Step 21: Defer chart code and optimize pet portrait delivery"
git push
```

Review the staged list before committing. Keep credentials and node_modules out of Git. If using a feature branch, merge using your normal workflow. Vercel root stays web, preset Vite. No Kaggle notebook changes. After deployment, check the production URL in a fresh browser window and test a receipt and the shared service separately.

## What changed

- Sponsor and Methodology load on demand. The planner requests its comparison chart within 450 CSS pixels of the viewport. If IntersectionObserver is missing the chart loads immediately. Loading errors show a reload option. Deep links wait for the target page to mount before focusing a section.
- An equivalent CSS entry animation respects reduced motion. This removes the animation library from the page’s download path without changing package dependencies.
- The original portrait file stays in public as a source asset. CSS selects one of two hashed derivatives, 736 or 1160 pixels square. The browser only requests the density it needs. A full visit to several screens may download more resources than the first view.
- Existing route tests wait for asynchronously loaded content. The same assertions remain. Additional checks cover chart delivery, portrait requests at two densities, restored focus, dashboard navigation and an intentionally blocked module.

## Evidence guide

Read qa21/after/summary.md first. The before and after folders preserve the measured local builds. Local reruns write to the ignored evidence directory. The old qa20 folder stays unchanged. Screenshots show fictional examples. Build manifests contain byte sizes and SHA-256 fingerprints. The ranking, fairness, sponsor and allocation algorithms are unchanged.

The Step 20 median of 83 in its original report was measured in an earlier session. We measured the verified Step 20 build again on the same machine as Step 21 and used that new median of 81 for comparison. Lighthouse used simulated mobile throttling on a gzip loopback server with Chromium 131.0.6778.0, Node 24.24 and Linux. The supplied comparison is a local lab experiment. It cannot establish live performance on Vercel, comprehension, fundraising conversion or compliance with all accessibility standards.

A separate preload experiment in Step 20 gave no reliable benefit. This revision focuses on transferring fewer bytes on the first visit. The existing unnecessary escape warning in web/src/review/screen.mjs is outside the performance patch.
