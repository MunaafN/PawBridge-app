import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fairQuote,nextSkips} from './fair.mjs';
const cases=JSON.parse(readFileSync(new URL('./fair-fixtures.json',import.meta.url)));
assert.equal(cases.length,300);
for(const {rows,gift,pool,skips,expected,after} of cases){
  const q=fairQuote(rows,gift,pool,skips);
  assert.deepEqual(q,expected);
  assert.deepEqual(nextSkips(rows,skips,gift,pool,q.ids),after);
}
const rows=[[80,8],[35,8],[35,8]];
assert.deepEqual(fairQuote(rows,40,40).ids,[0]);
assert.deepEqual(fairQuote(rows,40,40,[0,1,1]).ids,[1,2]);
assert.deepEqual(fairQuote([[80,8],[35,1]],40,40,[3,0]).ids,[1]);
assert.deepEqual(fairQuote([[35,1],[20,2],[20,2]],20,20).ids,[1,2]);
assert.deepEqual(fairQuote([[25,1]],20,20),{ids:[0],total:25,match:12,donor:13,unused:7});
assert.deepEqual(nextSkips(rows,[0,1,1],40,40,[0],true),[null,1,1]);
assert.deepEqual(nextSkips(rows,[0,1,3],35,0,[1]),[0,null,3]);
assert.deepEqual(nextSkips(rows,[0,1,1],40,40,[]),[0,1,1]);
assert.deepEqual(fairQuote([],1,0).ids,[]);
assert.deepEqual(fairQuote([[25,1]],1,0).ids,[]);
assert.equal(fairQuote(Array(100).fill([20,3]),1000,1000).ids.length,100);
for(const args of [[rows,0,10],[rows,20,-1],[rows,1.1,0],[rows,1,1,[1]],[[[2,0]],1,0],[Array(101).fill([1,1]),1,0]])
  assert.throws(()=>fairQuote(...args),RangeError);
assert.throws(()=>nextSkips(rows,[0,0,0],40,40,[1,1]),RangeError);
console.log('PASS: 300 quotes, 300 history updates, demo, bounds, direct gifts and invalid inputs');
