// Whole RM. Match is cumulative, so splitting a pledge cannot earn more.
export const tracks = {
  care: [['Luna • preventive care',40],['Milo • lab work',60],['Pepper • recovery',100]],
  food: [['Juniper • kitten meals',30],['Arlo • puppy meals',50],['Sunny • nutrition',120]]
};
export function create(track,cap,hours,now=Date.now(),policy='flat'){
  if(!['flat','tier'].includes(policy)||!['care','food'].includes(track)||![50,75,100].includes(cap)||![24,72,168].includes(hours)) throw Error('Invalid challenge');
  return {policy,track,cap,ends:now+hours*3600000,donor:0,version:0};
}
export function matched(d,cap,policy){
  if(policy==='flat')return Math.min(d,cap);
  return Math.min(cap,Math.floor(Math.min(d,40)/2)+Math.min(40,Math.max(0,d-40))+2*Math.max(0,d-80));
}
export function summary(s){
  const sponsor=matched(s.donor,s.cap,s.policy),total=s.donor+sponsor;
  let spare=total;
  const bills=tracks[s.track].map(([label,goal])=>{
    const funded=Math.min(spare,goal);spare-=funded;return {label,goal,funded};
  });
  return {sponsor,total,remaining:s.cap-sponsor,bills};
}
export function preview(s,amount,now=Date.now()){
  if(now>=s.ends)throw Error('Challenge ended');
  if(!Number.isInteger(amount)||amount<1||amount>100)throw Error('Enter whole RM from 1 to 100');
  const before=summary(s);
  if(before.total===200)throw Error('Goal reached');
  // Every allowed cap reaches RM200 exactly once the pool has run out.
  const gift=Math.min(amount,200-s.cap-s.donor);
  const next={...s,version:s.version+1,donor:s.donor+gift};
  const after=summary(next);
  return {next,gift,match:after.sponsor-before.sponsor,unused:amount-gift,total:after.total};
}
