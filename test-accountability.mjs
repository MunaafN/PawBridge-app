// Local test only. Pass an injected, isolated mock to the existing challenge handler.
import {handler} from './web/api/challenge.mjs'
import assert from 'node:assert/strict'
const mem=new Map()
async function db(cmd,...p){
  if(cmd==='SET'){mem.set(p[0],p[1]);return 'OK'}
  if(cmd==='GET')return mem.get(p[0])
  if(cmd==='EVAL'){
    const [script,,k,raw,next]=p
    if(script.includes('INCR')){const n=(mem.get(k)||0)+1;mem.set(k,n);return n}
    if(mem.get(k)!==raw)return 0
    mem.set(k,next);return 1
  }
  throw Error(cmd)
}
const run=handler(db,'fictional-test-token')
const origin='https://demo.invalid'
async function call(id='',body){
 const r=await run(new Request(origin+'/api/challenge'+(id?'?id='+id:''),body?{method:'POST',headers:{'Content-Type':'application/json',Origin:origin},body:JSON.stringify(body)}:{}))
 return {status:r.status,data:await r.json()}
}
const setup={action:'create',cap:100,track:'care',hours:24,policy:'tier'}
const {data:{id}}=await call('',setup)
assert.ok(id)
const send=(version,amount,n)=>call(id,{action:'pledge',nonce:String(n).padStart(32,'0'),version,amount})
const first=await send(0,40,1)
assert.equal(first.data.receipt.total,60)
assert.equal((await send(0,40,1)).data.replayed,true)
assert.equal((await send(0,40,2)).status,409)
const second=await send(1,40,3)
const last=await send(2,50,4)
const receipts=[first,second,last].map(x=>x.data.receipt)
assert.deepEqual(receipts.map(x=>[x.gift,x.match,x.unused,x.total]),[[40,20,0,60],[40,40,0,140],[20,40,30,200]])
const sum=field=>receipts.reduce((n,r)=>n+r[field],0)
const {data}=await call(id)
assert.equal(data.state.donor,sum('gift'))
assert.equal(data.state.version,3)
assert.equal(sum('match'),100)
assert.equal(sum('gift')+sum('match'),200)
assert.equal(sum('unused'),30)
assert.deepEqual(Object.keys(data),['state'])
assert.doesNotMatch(JSON.stringify(data),/nonce|ledger|token|secret/i)
assert.equal((await send(3,1,5)).status,400)
for(let i=0;i<4;i++)assert.equal((await call('',setup)).status,201)
assert.equal((await call('',setup)).status,429)
for(let i=0;i<89;i++)assert.equal((await call(id)).status,200)
assert.equal((await call(id)).status,429)
console.log('PASS mock challenge totals, replay, stale pledge, closure, public report privacy, creation and read limits')
import {checkReport} from './web/src/review/report.mjs'
import {summary} from './web/src/challenge/engine.mjs'
const report=summary(data.state)
assert.ok(checkReport(data.state,report))
for(const bad of [null,{}, {...report,remaining:1},{...report,total:201},{...report,sponsor:99},{...report,bills:[]},{...report,bills:[null,...report.bills.slice(1)]}])assert.equal(checkReport(data.state,bad),false)
for(const bad of [null,{},{...data.state,version:0},{...data.state,donor:101},{...data.state,cap:105}])assert.equal(checkReport(bad,report),false)
for(const track of ['care','food'])for(const cap of [50,75,100])for(const policy of ['flat','tier']){
  for(let donor=0;donor<=200-cap;donor++){
    const state={...data.state,track,cap,policy,donor,version:donor}
    assert.ok(checkReport(state,summary(state)))
  }
}
console.log('PASS 1,512 valid report states and 12 inconsistent inputs')
