import { randomBytes,createHmac } from 'node:crypto';
import {create,preview} from '../src/challenge/engine.mjs';
const token=()=>randomBytes(16).toString('hex');
const good=x=>typeof x==='string'&&/^[0-9a-f]{32}$/.test(x);
const reply=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
async function redis(...args){
  const r=await fetch(process.env.UPSTASH_REDIS_REST_URL,{method:'POST',
    headers:{Authorization:'Bearer '+process.env.UPSTASH_REDIS_REST_TOKEN,'Content-Type':'application/json'},
    body:JSON.stringify(args),signal:AbortSignal.timeout(5000)});
  if(!r.ok)throw Error('Backend');
  const v=await r.json();if(v.error||!('result' in v))throw Error('Backend');return v.result;
}
const rate="local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],60) end; return n";
const cas="if redis.call('GET',KEYS[1])~=ARGV[1] then return 0 end; local ttl=redis.call('PTTL',KEYS[1]); if ttl<=86400000 then return 0 end; redis.call('SET',KEYS[1],ARGV[2],'PX',ttl); return 1";
export function handler(db,secret){
  return async function run(request){
    try{
      if(!secret)return reply({error:'Shared mode unavailable'},503);
      const url=new URL(request.url);
      if(!['GET','POST'].includes(request.method))return reply({error:'Method'},405);
      const write=request.method==='POST';
      if(write && (request.headers.get('origin')!==url.origin||!request.headers.get('content-type')?.startsWith('application/json')))return reply({error:'Origin or type'},403);
      const ip=request.headers.get('x-vercel-forwarded-for')?.split(',')[0]||'local';
      const hash=createHmac('sha256',secret).update(ip).digest('hex').slice(0,24);
      const limit=async(kind,max)=>(await db('EVAL',rate,1,'pb15:rate:'+kind+':'+hash))<=max;
      if(!await limit(write?'post':'get',write?25:90))return reply({error:'Wait one minute'},429);
      if(write&&Number(request.headers.get('content-length'))>1024)return reply({error:'Size'},413);
      let data={};
      if(write){
        try{const text=await request.text();if(text.length>1024)throw Error();data=JSON.parse(text);if(!data||typeof data!=='object')throw Error()}
        catch{return reply({error:'Invalid request'},400)}
      }
      if(write&&data.action==='create'){
        if(!await limit('create',5))return reply({error:'Wait one minute'},429);
        let state;
        try{state=create(data.track,data.cap,data.hours,Date.now(),data.policy)}catch{return reply({error:'Invalid challenge'},400)}
        const id=token();
        const result=await db('SET','pb15:room:'+id,JSON.stringify({state,ledger:{}}),'EX',data.hours*3600+86400,'NX');
        if(result!=='OK')return reply({error:'Try again'},503);
        return reply({id,state},201);
      }
      const id=url.searchParams.get('id');
      if(!good(id))return reply({error:'Invalid link'},400);
      const key='pb15:room:'+id, raw=await db('GET',key);
      if(!raw)return reply({error:'Missing or expired challenge'},404);
      const {state,ledger}=JSON.parse(raw);
      if(!write)return reply({state});
      if(data.action!=='pledge'||!good(data.nonce))return reply({error:'Invalid pledge'},400);
      if(ledger[data.nonce])return reply({state,receipt:ledger[data.nonce],replayed:true});
      if(data.version!==state.version)return reply({error:'Balance changed. Review again.',state},409);
      let q;
      try{q=preview(state,data.amount)}catch(e){return reply({error:e.message},400)}
      const {next,...details}=q,receipt={...details,number:next.version};
      ledger[data.nonce]=receipt;
      if(!await db('EVAL',cas,1,key,raw,JSON.stringify({state:next,ledger}),state.ends))
        return reply({error:'Challenge updated or closed. Refresh and review.'},409);
      return reply({state:next,receipt});
    }catch{return reply({error:'Temporarily unavailable. Retry with the same request.'},503)}
  };
}
export default {fetch:handler(redis,process.env.UPSTASH_REDIS_REST_TOKEN)};
