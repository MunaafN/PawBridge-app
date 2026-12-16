import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {compareUrgent} from './urgent-slot.mjs'
import {quote} from './planner.mjs'
const load=file=>JSON.parse(readFileSync(new URL(file,import.meta.url),'utf8'))
const {ranking,allocation}=load('robustness-fixtures.json')
const metrics=load('robustness-results.json')
assert.equal(allocation.length,500)
assert.ok(ranking.length>=200 && ranking.length<=240)
let swaps=0
for(const v of ranking){
 const before=JSON.stringify(v.cases)
 const {ranked,adjusted}=compareUrgent(v.cases,25,25,v.preference)
 assert.deepEqual(ranked.map(x=>x.id),v.ids)
 assert.deepEqual(adjusted.map(x=>x.id),v.adjusted)
 if(v.ids.join()!=v.adjusted.join())swaps++
 assert.equal(new Set(v.adjusted).size,v.adjusted.length)
 for(const item of adjusted){
   const c=v.cases.find(x=>x.id===item.id)
   assert.equal(c.status,'open')
   assert.ok(item.match<=25 && item.donor<=25 && item.donor+item.match===c.gap)
 }
 assert.equal(JSON.stringify(v.cases),before)
}
assert.ok(swaps>0)
for(const {rows,gift,pool,points,spend} of allocation){
 const q=quote(rows,gift,pool)
 assert.equal(new Set(q.ids).size,q.ids.length)
 assert.equal(q.total,spend)
 assert.equal(q.ids.reduce((n,i)=>n+rows[i][0],0),spend)
 assert.equal(q.ids.reduce((n,i)=>n+(rows[i][1]<=2?4:rows[i][1]<=7?2:1),0),points)
 assert.ok(q.donor<=gift && q.match<=pool && q.donor+q.match===spend)
}
assert.equal(Object.keys(metrics.scenarios).length,4)
for(const s of Object.values(metrics.scenarios)){
 assert.equal(s.sessions,2000)
 assert.equal(s.slotUrgent,s.urgent.deadline)
 assert.ok(s.slotPreference>=s.preference.ranker)
}
assert.deepEqual(compareUrgent([],25,25,'dog'),{ranked:[],adjusted:[]})
assert.throws(()=>compareUrgent([],25,25,'unknown'))
console.log('PASS',ranking.length,'ranking cases including',swaps,'changes, 500 planner comparisons and 4 summary checks')
const demo=[20,25,30,40].map((gap,i)=>({id:String(i),species:i===3?'cat':'dog',category:'vet',days:[8,10,12,1][i],skips:0,views:0,status:'open',gap}))
const demoRun=(g=25)=>compareUrgent(demo,g,25,'dog')
assert.deepEqual(demoRun().ranked.map(x=>x.id),['0','1','2'])
assert.deepEqual(demoRun().adjusted.map(x=>x.id),['0','1','3'])
assert.deepEqual(demoRun(10).adjusted.map(x=>x.id),['0'])
assert.deepEqual(demoRun(5).adjusted,[])
demo[3].status='pending'
assert.deepEqual(demoRun().adjusted.map(x=>x.id),['0','1','2'])
console.log('PASS demo defaults, small budgets, empty results and pending exclusion')
