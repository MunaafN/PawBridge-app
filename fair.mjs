// Standalone ES module. Inputs must follow the same stable order as planner.mjs.
const valid=(x,lo,hi)=>Number.isInteger(x)&&x>=lo&&x<=hi;
const dense=a=>Array.isArray(a)&&Array.from(a).every(x=>x!==undefined);
function validate(rows,gift,pool,skips){
  if(!dense(rows)||rows.length>100||!valid(gift,1,1000)||!valid(pool,0,1000)||
    !dense(skips)||skips.length!==rows.length||!skips.every(x=>valid(x,0,100))||
    !rows.every(row=>Array.isArray(row)&&row.length===2&&valid(row[0],1,100000)&&valid(row[1],1,365)))
    throw new RangeError('Invalid rows, gift, pool or skips');
  return gift+Math.min(gift,pool);
}
export function fairQuote(rows,gift,pool,skips=Array(rows.length).fill(0)){
  const budget=validate(rows,gift,pool,skips);
  // At most 100 * (4 + 3 + 1) secondary points. One urgent bill dominates.
  const scores=new Int32Array(budget+1).fill(-1);
  const paths=Array(budget+1).fill(null);
  scores[0]=0;
  for(let i=0;i<rows.length;i++){
    const [gap,d]=rows[i];
    const points=(d<=2?801+4:d<=7?2:1)+Math.min(3,skips[i])+Number(gap>=80);
    for(let cost=budget;cost>=gap;cost--){
      const prev=scores[cost-gap];
      if(prev>=0 && prev+points>scores[cost]){
        scores[cost]=prev+points;
        paths[cost]={id:i,prev:paths[cost-gap]};
      }
    }
  }
  let total=0;
  for(let c=1;c<=budget;c++) if(scores[c]>=scores[total])total=c;
  const ids=[];
  for(let p=paths[total];p;p=p.prev)ids.push(p.id);
  ids.reverse();
  const match=Math.min(pool,Math.floor(total/2));
  return {ids,total,match,donor:total-match,unused:gift-total+match};
}
// Call once per successful commit, for ALL strategies. Use pre-commit balance.
export function nextSkips(rows,skips,gift,pool,selected,restricted=false){
  const budget=validate(rows,gift,pool,skips);
  if(!dense(selected)||typeof restricted!=='boolean'||new Set(selected).size!==selected.length||
     !selected.every(i=>valid(i,0,rows.length-1))||selected.reduce((s,i)=>s+rows[i][0],0)>budget)
    throw new RangeError('Invalid selection');
  const chosen=new Set(selected);
  return skips.map((k,i)=>chosen.has(i)?null:Math.min(3,k+Number(selected.length>0&&!restricted&&rows[i][0]<=budget)));
}
