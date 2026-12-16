import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {plan,quote} from './planner.mjs';
for(const x of JSON.parse(readFileSync(new URL('./fixtures.json',import.meta.url))))assert.deepEqual(plan(x.rows,x.budget),x.expected);
assert.deepEqual(plan([[35,1],[20,2],[20,2]],40),[1,2]);
assert.throws(()=>quote([],0,0));
assert.throws(()=>plan([[1,0]],10));
for(let gift=1;gift<101;gift++)for(let pool=0;pool<31;pool++){
 const q=quote([[35,1],[20,2],[20,2],[13,9]],gift,pool);
 assert(q.donor<=gift&&q.match<=pool&&q.match<=q.donor&&q.total===q.donor+q.match&&q.unused>=0);
}
console.log('Parity, validation and sponsor checks passed');
import {earliest} from './planner.mjs';
assert.deepEqual(earliest([[35,1],[20,2],[20,2]],20,20),{ids:[0],total:35,donor:18,match:17,unused:2});
