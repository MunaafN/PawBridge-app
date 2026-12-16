import {preview,summary} from './engine.mjs';
export {preview,summary};
const validId=id=>typeof id==='string'&&/^[a-f0-9]{32}$/.test(id);
async function request(id,body){
  if(id!==null&&!validId(id))throw Error('Invalid room');
  const url='/api/challenge'+(id?'?id='+id:'');
  const response=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(10000),
    ...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});
  if(!response.headers.get('content-type')?.includes('application/json'))throw Error('Shared mode is not configured');
  const data=await response.json();
  if(!response.ok)throw Object.assign(new Error(data.error),{status:response.status});
  return data;
}
export const createRoom=(track='care',cap=100,hours=168,policy='flat')=>request(null,{action:'create',track,cap,hours,policy});
export const readRoom=id=>request(id);
export function prepare(id,state,amount){
  if(!validId(id))throw Error('Invalid room');
  const nonce=crypto.randomUUID().replaceAll('-','');
  return {id,quote:preview(state,amount),body:{action:'pledge',nonce,amount,version:state.version}};
}
// Reuse the SAME prepared object for retries. Never infer success from a preview.
export const confirmPledge=prepared=>request(prepared.id,prepared.body);
export function challengeCard(id,state){
  if(!validId(id))throw Error('Invalid room');
  const {total,sponsor,bills}=summary(state);
  const label=state.track==='care'?'Care Circle':'Meal Circle';
  return ['PawBridge • '+label+' • Simulation only. No money moves.',
    'RM'+total+' of RM200 • RM'+state.donor+' pledged + RM'+sponsor+' matched.',
    bills.filter(b=>b.funded===b.goal).length+' of 3 fictional bills covered.',
    'Ends '+new Date(state.ends).toISOString(),location.origin+'/#/challenge/'+id].join('\n');
}
