// Whole RM inputs except fee (basis points) and fixed (sen per gift).
export function estimate(donors,gift,pool,hosting,fee,fixed,review) {
  const values=[donors,gift,pool,hosting,fee,fixed,review]
  const max=[1000,1000,1000000,100000,10000,10000,100000]
  if(values.some((x,i)=>!Number.isInteger(x)||x<0||x>max[i])||gift===0) throw RangeError('Invalid scenario')
  const perGift=Math.floor((gift*fee+50)/100)+fixed
  const donorSen=100*gift*donors
  const sponsorSen=Math.min(pool*100,donorSen)
  const feeSen=donors*perGift
  const overhead=100*(hosting+review)
  const costSen=overhead+feeSen
  let threshold=null
  for(let n=0;n<=1000;n++) {
    const gross=n*100*gift
    if(gross+Math.min(pool*100,gross)>=overhead+n*perGift){threshold=n;break}
  }
  return {donorSen,sponsorSen,feeSen,costSen,balanceSen:donorSen+sponsorSen-costSen,threshold}
}
