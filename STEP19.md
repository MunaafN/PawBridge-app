# Step 19 • PawBridge care gallery

This update applies to the Step 18 repository. It includes only changed files. Keep your notebook, Vercel settings, APIs and other project files.

## Apply in Antigravity

1. Open your existing PawBridge-app folder. Run git status and back up local edits first. Extract this archive into a separate folder.
2. Merge the extracted web folder into the existing web folder. Keep all unrelated files. If you edited web/src/App.tsx or web/index.html since Step 18, compare those files and merge the changes manually. Copy STEP19.md into the repository root.
3. From the repository root, run the checks below. No dependencies were added. If packages are missing, run npm ci --prefix web first.

```sh
npm test --prefix web
npm run lint --prefix web
npm run build --prefix web
npm run dev --prefix web
```

4. Open the address printed by Vite. In a fresh browser profile Milo has a RM35 bill. The default sponsor can cover RM17, leaving RM18. Check the invoice, change the limit to RM10, then try RM18. Review and cancel before testing confirmation. Confirm only in the simulation. Reload and verify one receipt. Use a fresh profile for demo rehearsals to protect existing planner history.
5. In a separate terminal review the diff and stage just this update.

```sh
git status --short
git diff -- web/src/App.tsx web/index.html
git add STEP19.md web/index.html web/public/care-portraits.webp web/src/App.tsx web/src/CareGallery.test.tsx web/src/components/CareGallery.tsx web/src/components/care.css
git diff --cached --stat
git commit -m "Step 19: Add responsive pet gallery and single-bill review"
git push
```

If using a feature branch, merge through your usual workflow. Vercel should keep web as its root. After deployment, check the public URL on a phone and desktop and test a shared challenge there. No notebook update is needed for this UI change.

## Scope and evidence

The portraits are AI-generated illustrations of fictional pets. The kitten represents Community Challenges. The gallery filters only open cases. Each bar estimates one bill's possible sponsor share independently. Never add these bars together or describe them as past donations. Use the comparison planner for joint allocations. The existing confirmation, stale-state checks and simulated receipts remain in place.

Local verification covered 43 web tests, nine root Node checks, a production build and Chromium at 320, 390, 1024 and 1440 pixels wide. A scoped axe scan of the mobile header and gallery reported no violations for the selected WCAG A and AA rules. This is not a site-wide accessibility certification. Lint reports an existing unnecessary escape in src/review/screen.mjs. Vite reports a large JavaScript chunk. No public deployment, live shared storage test or participant study was performed.

## Usability check before recording

Invite a few volunteers to try the demo without instructions. Ask each to find the earliest bill, explain their own share, review and cancel, then compare plans for RM20. Record anonymous task completion, time, points of confusion and whether anyone believed money moved. Report only observed results and keep participant details private.
