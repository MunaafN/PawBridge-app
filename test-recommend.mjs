import {recommend} from './recommend.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const data=JSON.parse(readFileSync(new URL('ranking-fixtures.json',import.meta.url)));
assert.equal(data.length,500);
for(const {cases,gift,pool,p,h,expected} of data){
  const before=JSON.stringify(cases);
  const result=recommend(cases,gift,pool,p,h);
  assert.deepEqual(result.map(x=>x.id),expected);
  assert.equal(JSON.stringify(cases),before);
  for(const item of result){
    const bill=cases.find(x=>x.id===item.id);
    assert.equal(bill.status,'open');
    assert(item.donor<=gift && item.match<=pool && item.match<=item.donor && item.donor+item.match===bill.gap);
  }
}
const cat={id:'c',species:'cat',category:'vet',gap:25,days:6,status:'open',skips:0,views:1};
const dog={...cat,id:'d',species:'dog',days:1};
const rows=[dog,cat];
assert.equal(recommend(rows,20,20)[0].id,'d');
const top=recommend(rows,20,20,{species:'cat'},[dog,dog,dog])[0];
assert.deepEqual([top.id,top.donor,top.match],['c',13,12]);
assert.equal(recommend(rows,20,20,{},[cat,cat])[0].id,'c');
assert.deepEqual(recommend(rows,20,0),[]);
assert.equal(recommend([{...cat,species:'unknown'}],25,0,{species:'cat'})[0].reasons.includes('Species preference'),false);
for(const status of ['flagged','pending','overdue','funded'])assert.deepEqual(recommend([{...cat,status}],50,0),[]);
for(const args of [[[dog,dog],20,10],[rows,0,0],[rows,20,1001],[rows,1.5,2],[rows,30,10,{species:'unknown'}]])assert.throws(()=>recommend(...args),RangeError);
console.log('PASS: 500 ordered ID comparisons, affordability, history override, cold start, eligibility and invalid inputs');
