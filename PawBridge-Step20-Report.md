# PawBridge | Step 20 automated validation

The initial build and revised build both completed the simulated donation flow at four viewport widths. The revised build scored 100/100 for automated accessibility and 83/100 for performance in the median mobile Lighthouse run. These are local lab measurements. Independent user testing remains outstanding.

## Production builds tested locally

| Measure | Step 19 | Revised build |
|---|---:|---:|
| Web tests passed | 43 | 43 |
| Root Node commands passed | 9 | 9 |
| Browser task checks passed | 32 / 32 | 32 / 32 |
| Lighthouse performance, median | 83/100 | 83/100 |
| Lighthouse accessibility, median | 96/100 | 100/100 |
| First contentful paint | 2.57 s | 2.57 s |
| Largest contentful paint | 4.06 s | 4.05 s |
| Total blocking time | 110 ms | 103 ms |
| Cumulative layout shift | 0.000 | 0.000 |
| axe flagged node occurrences across six scans | 16 | 0 |

Three fresh mobile Lighthouse runs per build. Performance scores in run order were 82, 83, 83 before and 83, 82, 83 after. Each metric uses its own median. Small differences can reflect run-to-run variation. The local server uses gzip and simulated mobile throttling. It does not reproduce Vercel, a real handset or visitor traffic.

## What changed

The original helper text and receipt footnote had 4.42 to 1 contrast. A sponsor figure on cream had 4.30 to 1. Both fell below the 4.5 to 1 target. The patch darkens those colors, gives the funding chart a labeled group role and lets the pet buttons expose their visible text to assistive technology. The allocation logic is unchanged.

axe scanned the planner, open review and receipts at 390 and 1440 pixels. Repeated findings on the same element count once per scan. These counts are not unique defects. Manual checks remain for color-contrast, aria-hidden-focus. Automated results cannot certify accessibility.

## Browser checks

Chromium 131.0.6778.0, Playwright, reduced motion, fresh context per size. Viewports in CSS pixels were 320 × 740, 390 × 844, 768 × 1024, 1440 × 960. Each size ran the same eight checks.

- Home loads, three pets, controls within viewport
- Filter, empty state, reset and sort
- Milo invoice and keyboard dismissal
- Two allocation policies show expected cases and amounts
- Shortfall, invalid zero and custom gift synchronization
- Review split and cancel without receipt
- Confirm, reload receipt, two open cases and RM3 left
- Reset restores initial state

The default optimizer covered Luna and Pepper for RM40. Earliest Deadline covered Milo for RM35. The single-bill review showed RM18 from the donor and RM17 from the sponsor. The simulated receipt survived a refresh with RM3 remaining in the pool. No real payments or shared-room writes occurred.

## Planner computation time

| Bills | Median | 95th percentile |
|---:|---:|---:|
| 3 | 0.007 ms | 0.044 ms |
| 12 | 0.218 ms | 0.539 ms |
| 50 | 5.440 ms | 9.094 ms |
| 100 | 12.811 ms | 14.509 ms |

Node v24.24.0 on linux. For each size, five warm-ups and 50 measured calls to quote with seeded synthetic bills of RM5–120, deadlines of 1–14 days, and RM1,000 each for gift and pool. The timer covers the optimizer alone. The 95th percentile uses nearest rank. We checked conservation, caps and unique bill IDs. This does not measure concurrent users, server capacity or real adoption.

## Economics and limits

The original economics suite compares 864 fixture scenarios. Under the existing illustrative model for 1,000 monthly active users, 20 gifts of RM20 plus RM200 sponsor funding yield RM600 gross. Assumed RM90 hosting, RM50 support, RM0 paid model inference and RM22 processing leave RM438 after assumed costs. Five gifts without sponsorship yield a RM45.50 shortfall. These are assumptions, not verified vendor prices, commitments or observed revenue. See ECONOMICS.md.

The app still has a large JavaScript bundle and an existing lint warning in web/src/review/screen.mjs. Profile the chart dependency and test deferring it before claiming a speed improvement. Cold-start performance, assistive technology use and live shared storage need separate checks. Automated passes do not measure whether a donor understands the split or chooses to give.

## Suggested competition wording after deploying the tested revision

We tested the simulated funding flow in Chromium at four viewport widths. All 32 scripted checks passed. Automated scans identified contrast and labeling problems that we addressed. The revised local build scored 100/100 for accessibility and 83/100 for performance across three mobile Lighthouse runs (medians). These checks cover software behavior. Independent usability, real fundraising conversion and shelter outcomes remain unmeasured.

## Evidence files

See qa20/baseline and qa20/evidence for browser logs, build hashes, screenshots, test output, sampled timings and Lighthouse metric extracts. Lighthouse 12.8.2 and axe-core 4.10.3. Reproduction instructions are in STEP20.md.
