import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
process.chdir(import.meta.dirname)
const get=(dir,f)=>JSON.parse(readFileSync(dir+'/'+f+'.json','utf8'))
const revised=process.argv[2]==='snapshot'?'after':'evidence'
const median=a=>[...a].sort((x,y)=>x-y)[1]
function summary(dir){
 const lab=get(dir,'lighthouse')
 assert.equal(lab.length,3)
 const main=get(dir,'build').files.find(f=>/^index-.*\.js$/.test(f.file))
 const metric=k=>median(lab.map(r=>r.metrics[k]))
 return [main.bytes,main.gzip,metric('total-byte-weight'),median(lab.map(r=>r.scores.performance)),median(lab.map(r=>r.scores.accessibility)),Math.round(metric('first-contentful-paint')),Math.round(metric('largest-contentful-paint')),Math.round(metric('total-blocking-time')),metric('cumulative-layout-shift')]
}
const old=summary('before'),current=summary(revised)
const labels=['Entry JS, bytes','Entry JS, gzip bytes','Mobile transfer, bytes','Mobile performance / 100','Automated accessibility / 100','First contentful paint, ms','Largest contentful paint, ms','Total blocking time, ms','Cumulative layout shift']
const browser=get(revised,'browser'),extra=get(revised,'routes'),checks=get(revised,'checks')
assert.equal(browser.length,4)
assert.ok(browser.every(r=>r.passed.length===8&&!r.errors.length))
assert.equal(extra.flatMap(r=>r.checked).length,17)
assert.ok(checks.every(c=>c.exit===0))
const scans=browser.flatMap(r=>r.scans)
assert.equal(scans.length,6)
const violations=scans.flatMap(s=>s.violations).length
const tests=checks.find(c=>c.command==='npm test --prefix web').log.match(/Tests\s+(\d+) passed/)?.[1] ?? 'Unparsed count for'
const lines=['# PawBridge | Step 21 performance check','','Local production builds, simulated mobile throttling, three fresh Lighthouse launches per build. Each metric uses its own median. The reference is the Step 20 build measured again during Step 21. Hardware, browser versions and system load affect repeat measurements.','','| Measurement | Step 20 reference | Step 21 |','|---|---:|---:|',...labels.map((label,i)=>'| '+label+' | '+old[i]+' | '+current[i]+' |'),'',
'The entry script shrank by '+((1-current[0]/old[0])*100).toFixed(1)+'%. Total initial transfer changed by '+((current[2]/old[2]-1)*100).toFixed(1)+'%. The chart library downloads later when needed. These figures do not represent every route combined.','',
'Performance runs before and after','',...['before',revised].map((d,i)=>'- '+(i?'Step 21':'Step 20')+' — '+get(d,'lighthouse').map(r=>r.scores.performance).join(', ')),'',
'## Functional checks','', '- '+tests+' web tests and '+checks.filter(c=>c.command.startsWith('node ')).length+' Node suites passed.',
'- Eight browser scenarios at four viewport sizes passed. Six axe scans reported '+violations+' automated rule violations. Manual review remains necessary.',
'- Eight delivery and navigation checks at two sizes passed, plus one simulated failure recovery test.',
'- The original invoice normalization lint warning remains. Check checks.json for current tool messages.','',
'The static server uses gzip on loopback. The tests do not measure public network performance, real-user behavior or live shared storage. A 100 accessibility score cannot certify accessibility.']
const md=lines.join('\n')+'\n'
writeFileSync(revised+'/summary.md',md)
console.log(md)
if(violations) process.exitCode=1
