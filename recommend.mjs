// Scores order suggestions only. Use the existing planner for actual allocation.
import { weights } from './ranking-weights.mjs';
const species=['cat','dog','other','unknown'];
const categories=['vet','preventive','recovery','nutrition','other','unknown'];
const valid=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
function validateTaste(x, optional=false){
  if(!x||typeof x!=='object'||Array.isArray(x))return false;
  return [['species',species],['category',categories]].every(([key,list])=>
    optional ? x[key]===undefined || (list.includes(x[key])&&x[key]!=='unknown') : list.includes(x[key]));
}
export function recommend(cases,gift,pool,preferences={},history=[]){
  if(!Array.isArray(cases)||cases.length>100||!valid(gift,1,1000)||!valid(pool,0,1000)||
     !validateTaste(preferences,true)||!Array.isArray(history)||history.length>5||
     !Array.from(history).every(x=>validateTaste(x)))throw RangeError('Invalid ranking input');
  const seen=new Set(), ranked=[];
  const fallback=!preferences.species&&!preferences.category&&!history.length;
  const recent=history.slice().reverse();
  for(const c of cases){
    if(!c||typeof c.id!=='string'||!c.id.trim()||seen.has(c.id))throw RangeError('Missing or duplicate ID');
    seen.add(c.id);
    if(c.status!=='open')continue;
    if(!validateTaste(c)||!valid(c.gap,1,100000)||!valid(c.days,1,365)||!valid(c.skips,0,3)||
       !valid(c.views,0,Number.MAX_SAFE_INTEGER))throw RangeError('Invalid case');
    if(c.gap>gift+Math.min(gift,pool))continue;
    const signal=key=>{
      if(c[key]==='unknown')return [0,0];
      if(preferences[key])return [10*Number(preferences[key]===c[key]),0];
      return [0,recent.reduce((s,x,j)=>s+(x[key]===c[key]?[4,3,1,1,1][j]:0),0)];
    };
    const [a,b]=signal('species'),[x,y]=signal('category');
    const features=[a,x,b,y,c.days<=2?10:c.days<=7?5:0,3*c.skips,Math.max(0,10-2*c.views)];
    const score=features.reduce((s,v,j)=>s+v*weights[j],0);
    const explanations=['Species preference','Care preference','Recent species choice','Recent care choice',
      c.days<=2?'Due within two days':'Due within a week','Previously skipped','Low exposure in this demo'];
    const reasons=fallback?['Deadline order']:features.map((v,j)=>[v*weights[j],explanations[j]])
       .filter(([v])=>v>0).sort((u,v)=>v[0]-u[0]).slice(0,2).map(x=>x[1]);
    const match=Math.min(pool,Math.floor(c.gap/2));
    ranked.push({c,score,info:{id:c.id,reasons,match,donor:c.gap-match}});
  }
  ranked.sort((a,b)=>fallback?a.c.days-b.c.days||b.c.skips-a.c.skips||a.c.views-b.c.views:b.score-a.score);
  return ranked.slice(0,3).map(x=>x.info);
}
