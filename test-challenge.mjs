import {create,preview,summary} from './web/src/challenge/engine.mjs';
import {handler} from './web/api/challenge.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const fixtures=JSON.parse(readFileSync(new URL('./challenge-fixtures.json',import.meta.url)));
assert.equal(fixtures.length,5250);
for(const [policy,cap,d,amount,...expected] of fixtures){
  const s={...create('care',cap,24,0,policy),donor:d};
  const q=preview(s,amount,0);
  assert.deepEqual([q.next.donor,q.gift,q.match,q.unused,q.total],expected);
  assert.equal(summary(q.next).bills.reduce((v,b)=>v+b.funded,0),q.total);
  assert(summary(q.next).remaining>=0);
}
for(const bad of [1.5,-1,0,101,'5'])assert.throws(()=>preview(create('food',75,24),bad));
assert.throws(()=>preview(create('care',100,24,0),1,86400000));
assert.throws(()=>preview({...create('care',100,24),donor:100},1));
assert.throws(()=>create('fake',100,24));
const mem=new Map();
async function mock(cmd,...p){
  if(cmd==='SET'){if(mem.has(p[0]))return null;mem.set(p[0],p[1]);return 'OK'}
  if(cmd==='GET')return mem.get(p[0]);
  if(cmd==='EVAL'){
    const [script,,k,raw,next,ends]=p;
    if(script.includes('INCR')){mem.set(k,(mem.get(k)||0)+1);return mem.get(k)}
    if(mem.get(k)!==raw||Date.now()>=ends)return 0;
    mem.set(k,next);return 1;
  }
  throw Error(cmd);
}
const api=handler(mock,'local-tests');
const origin='https://demo.invalid';
async function send(id='',data,site=origin){
  const r=await api(new Request(origin+'/api/challenge?id='+id,data?{method:'POST',headers:{Origin:site,'Content-Type':'application/json'},body:JSON.stringify(data)}:{}));
  return [r.status,await r.json()];
}
const setup={action:'create',track:'care',policy:'tier',cap:100,hours:24};
assert.equal((await send('',setup,'https://wrong.invalid'))[0],403);
const [status,{id}]=await send('',setup);assert.equal(status,201);
const first={action:'pledge',nonce:'a'.repeat(32),amount:40,version:0};
const both=await Promise.all([send(id,first),send(id,{...first,nonce:'b'.repeat(32)})]);
assert.deepEqual(both.map(x=>x[0]).sort(),[200,409]);
const winner=both[0][0]===200?'a':'b';
const replay=await send(id,{...first,nonce:winner.repeat(32)});
assert.equal(replay[1].replayed,true);
assert.equal(replay[1].receipt.total,60);
assert.equal((await send(id))[1].state.version,1);
assert.equal((await send(id,{...first,nonce:'c'.repeat(32),version:1,amount:100}))[1].receipt.unused,40);
assert.equal((await send(id,{...first,nonce:'d'.repeat(32),version:2}))[0],400);
for(let i=0;i<5;i++)await send('',setup);
assert.equal((await send('',setup))[0],429);
console.log('PASS 5250 quotes, bill totals, limits, expiry and mock API race, replay, overfill, origin, rate limit');
