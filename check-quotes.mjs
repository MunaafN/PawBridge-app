import {quote,earliest} from './planner.mjs'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const data=JSON.parse(readFileSync(new URL('./quote-fixtures.json',import.meta.url)))
assert.equal(data.length,300)
for(const {rows,gift,pool,expected} of data){
  assert.deepEqual(quote(rows,gift,pool),expected.optimized)
  assert.deepEqual(earliest(rows,gift,pool),expected.earliest)
}
console.log('600 complete quotes match Python')
