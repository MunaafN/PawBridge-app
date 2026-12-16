import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {estimate} from './web/src/economics/model.mjs'
const rows=JSON.parse(readFileSync(new URL('./economics-fixtures.json',import.meta.url)))
assert.equal(rows.length,864)
for(const [v,r] of rows) {
  const got=estimate(...v)
  assert.deepEqual(got,r)
  assert.ok(got.sponsorSen<=Math.min(v[2]*100,got.donorSen))
  if(got.threshold!==null) {
    const balance=n=>estimate(n,...v.slice(1)).balanceSen
    assert.ok(balance(got.threshold)>=0)
    if(got.threshold>0)assert.ok(balance(got.threshold-1)<0)
  }
}
for(const bad of [null,'2',-1,1.1,1001,NaN,Infinity]) assert.throws(()=>estimate(bad,20,200,90,300,50,50))
assert.throws(()=>estimate(1,0,0,0,0,0,0))
assert.equal(estimate(20,20,200,90,300,50,50).balanceSen,43800)
assert.equal(estimate(1,1,0,1,10000,100,0).threshold,null)
console.log('PASS 864 Python/JS scenarios, sponsor caps, break-even boundaries and invalid inputs')
