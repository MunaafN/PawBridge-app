# PawBridge | Step 21 performance check

Local production builds, simulated mobile throttling, three fresh Lighthouse launches per build. Each metric uses its own median. The reference is the Step 20 build measured again during Step 21. Hardware, browser versions and system load affect repeat measurements.

| Measurement | Step 20 reference | Step 21 |
|---|---:|---:|
| Entry JS, bytes | 1100371 | 498966 |
| Entry JS, gzip bytes | 320692 | 143877 |
| Mobile transfer, bytes | 589151 | 338349 |
| Mobile performance / 100 | 81 | 96 |
| Automated accessibility / 100 | 100 | 100 |
| First contentful paint, ms | 2577 | 1654 |
| Largest contentful paint, ms | 4093 | 2556 |
| Total blocking time, ms | 163 | 36 |
| Cumulative layout shift | 0 | 0 |

The entry script shrank by 54.7%. Total initial transfer changed by -42.6%. The chart library downloads later when needed. These figures do not represent every route combined.

Performance runs before and after

- Step 20 — 81, 80, 81
- Step 21 — 96, 96, 96

## Functional checks

- undefined web tests and 9 Node suites passed.
- Eight browser scenarios at four viewport sizes passed. Six axe scans reported 0 automated rule violations. Manual review remains necessary.
- Eight delivery and navigation checks at two sizes passed, plus one simulated failure recovery test.
- The original invoice normalization lint warning remains. Check checks.json for current tool messages.

The static server uses gzip on loopback. The tests do not measure public network performance, real-user behavior or live shared storage. A 100 accessibility score cannot certify accessibility.
