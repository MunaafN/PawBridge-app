// Separate optional display experiment. Never use this to allocate funds.
import {recommend} from './recommend.mjs'
export function compareUrgent(cases,gift,pool,species){
  if(!['dog','cat'].includes(species))throw RangeError('Choose dog or cat')
  const ranked=recommend(cases,gift,pool,{species},[])
  const deadline=recommend(cases,gift,pool,{},[])
  const byId=new Map(cases.map(c=>[c.id,c]))
  const urgent=item=>byId.get(item.id).days<=2
  const preferred=item=>byId.get(item.id).species===species
  const adjusted=ranked.slice()
  if(ranked.length===3 && deadline.length && urgent(deadline[0]) && !ranked.some(urgent)){
    const count=ranked.filter(preferred).length
    let replace=2
    if(count===1 && preferred(ranked[replace])) replace--
    adjusted[replace]={...deadline[0],reasons:['Urgent slot: due within two days']}
  }
  return {ranked,adjusted}
}
