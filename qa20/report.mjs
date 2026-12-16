import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
process.chdir(import.meta.dirname)
const median=a=>[...a].sort((x,y)=>x-y)[1]
function summary(folder){
 const get=n=>JSON.parse(readFileSync(folder+'/'+n+'.json','utf8'))
 const checks=get('checks'),runs=get('browser'),lab=get('lighthouse'),timings=get('timings'),build=get('build')
 assert.equal(lab.length,3)
 assert.equal(runs.length,4)
 assert.ok(checks.every(c=>c.exit===0))
 const scans=runs.flatMap(r=>r.scans)
 assert.equal(scans.length,6)
 assert.ok(runs.every(r=>r.passed.length===8&&!r.errors.length))
 const issues=scans.flatMap(s=>s.violations)
 return {build,timings,lab,scans,runs,checks,issues,tests:checks[2].log.match(/Tests\s+(\d+) passed/)?.[1],performance:median(lab.map(l=>l.scores.performance)),accessibility:median(lab.map(l=>l.scores.accessibility)),metric:k=>median(lab.map(l=>l.metrics[k])),nodes:issues.reduce((a,v)=>a+v.nodes.length,0)}
}
const a=summary('baseline'),b=summary('evidence')
const rows=[
 ['Web tests passed',r=>r.tests],['Root Node commands passed',r=>r.checks.length-3],['Browser task checks passed',r=>r.runs.flatMap(x=>x.passed).length+' / 32'],
 ['Lighthouse performance, median',r=>r.performance+'/100'],['Lighthouse accessibility, median',r=>r.accessibility+'/100'],
 ['First contentful paint',r=>(r.metric('first-contentful-paint')/1000).toFixed(2)+' s'],
 ['Largest contentful paint',r=>(r.metric('largest-contentful-paint')/1000).toFixed(2)+' s'],
 ['Total blocking time',r=>Math.round(r.metric('total-blocking-time'))+' ms'],
 ['Cumulative layout shift',r=>r.metric('cumulative-layout-shift').toFixed(3)],
 ['axe flagged node occurrences across six scans',r=>r.nodes]]
const result=[
'# PawBridge | Step 20 automated validation','',
'The initial build and revised build both completed the simulated donation flow at four viewport widths. The revised build scored '+b.accessibility+'/100 for automated accessibility and '+b.performance+'/100 for performance in the median mobile Lighthouse run. These are local lab measurements. Independent user testing remains outstanding.','',
'## Production builds tested locally','','| Measure | Step 19 | Revised build |','|---|---:|---:|',
...rows.map(([name,fn])=>'| '+name+' | '+fn(a)+' | '+fn(b)+' |'),'',
'Three fresh mobile Lighthouse runs per build. Performance scores in run order were '+a.lab.map(l=>l.scores.performance).join(', ')+' before and '+b.lab.map(l=>l.scores.performance).join(', ')+' after. Each metric uses its own median. Small differences can reflect run-to-run variation. The local server uses gzip and simulated mobile throttling. It does not reproduce Vercel, a real handset or visitor traffic.','',
'## What changed','','The original helper text and receipt footnote had 4.42 to 1 contrast. A sponsor figure on cream had 4.30 to 1. Both fell below the 4.5 to 1 target. The patch darkens those colors, gives the funding chart a labeled group role and lets the pet buttons expose their visible text to assistive technology. The allocation logic is unchanged.','',
'axe scanned the planner, open review and receipts at 390 and 1440 pixels. Repeated findings on the same element count once per scan. These counts are not unique defects. Manual checks remain for '+([...new Set(b.scans.flatMap(s=>s.manualReview))].join(', ')||'keyboard, screen reader and visual behavior')+'. Automated results cannot certify accessibility.','',
'## Browser checks','','Chromium '+b.runs[0].browser+', Playwright, reduced motion, fresh context per size. Viewports in CSS pixels were '+b.runs.map(r=>r.width+' × '+r.height).join(', ')+'. Each size ran the same eight checks.','',
...b.runs[0].passed.map(t=>'- '+t),'',
'The default optimizer covered Luna and Pepper for RM40. Earliest Deadline covered Milo for RM35. The single-bill review showed RM18 from the donor and RM17 from the sponsor. The simulated receipt survived a refresh with RM3 remaining in the pool. No real payments or shared-room writes occurred.','',
'## Planner computation time','','| Bills | Median | 95th percentile |','|---:|---:|---:|',
...b.timings.map(t=>'| '+t.size+' | '+t.medianMs.toFixed(3)+' ms | '+t.p95Ms.toFixed(3)+' ms |'),'',
'Node '+b.build.node+' on '+b.build.platform+'. For each size, five warm-ups and 50 measured calls to quote with seeded synthetic bills of RM5–120, deadlines of 1–14 days, and RM1,000 each for gift and pool. The timer covers the optimizer alone. The 95th percentile uses nearest rank. We checked conservation, caps and unique bill IDs. This does not measure concurrent users, server capacity or real adoption.','',
'## Economics and limits','','The original economics suite compares 864 fixture scenarios. Under the existing illustrative model for 1,000 monthly active users, 20 gifts of RM20 plus RM200 sponsor funding yield RM600 gross. Assumed RM90 hosting, RM50 support, RM0 paid model inference and RM22 processing leave RM438 after assumed costs. Five gifts without sponsorship yield a RM45.50 shortfall. These are assumptions, not verified vendor prices, commitments or observed revenue. See ECONOMICS.md.','',
'The app still has a large JavaScript bundle and an existing lint warning in web/src/review/screen.mjs. Profile the chart dependency and test deferring it before claiming a speed improvement. Cold-start performance, assistive technology use and live shared storage need separate checks. Automated passes do not measure whether a donor understands the split or chooses to give.','',
'## Suggested competition wording after deploying the tested revision','',
'We tested the simulated funding flow in Chromium at four viewport widths. All 32 scripted checks passed. Automated scans identified contrast and labeling problems that we addressed. The revised local build scored '+b.accessibility+'/100 for accessibility and '+b.performance+'/100 for performance across three mobile Lighthouse runs (medians). These checks cover software behavior. Independent usability, real fundraising conversion and shelter outcomes remain unmeasured.','',
'## Evidence files','','See qa20/baseline and qa20/evidence for browser logs, build hashes, screenshots, test output, sampled timings and Lighthouse metric extracts. Lighthouse '+b.lab[0].version+' and axe-core '+b.scans[0].version+'. Reproduction instructions are in STEP20.md.'
]
writeFileSync('../PawBridge-Step20-Report.md',result.join('\n')+'\n')
if(b.nodes){console.error('Accessibility findings need review');process.exitCode=1}
