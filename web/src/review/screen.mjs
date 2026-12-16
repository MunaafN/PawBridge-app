// Input is a minimal projection of local fictional records. Never send to a server.
const key = s => typeof s==='string' ? s.normalize('NFKC').toLowerCase().replace(/[\s._/\-]+/gu,'') : ''
export function compareInvoice(a,b) {
  const x=key(a?.invoice),y=key(b?.invoice)
  if(!x || !y)return 'incomplete'
  if(x===y)return 'same-key'
  const u=Array.from(x),v=Array.from(y)
  if(Math.min(u.length,v.length)<6 || Math.abs(u.length-v.length)>1)return 'clear'
  if(!['pet','shelter','category'].every(k=>key(a[k])&&key(a[k])===key(b[k])))return 'clear'
  let i=0,j=0,edits=0
  while(i<u.length && j<v.length){
    if(u[i]===v[j]){i++;j++;continue}
    if(++edits>1)return 'clear'
    if(u.length>=v.length)i++
    if(v.length>=u.length)j++
  }
  return edits+(u.length-i)+(v.length-j)===1?'one-edit':'clear'
}
export function screenInvoice(candidate,history) {
  if(!key(candidate?.invoice)) throw RangeError('Enter an invoice reference with a usable identifier')
  if(!Array.isArray(history))throw TypeError('Missing invoice history')
  const matches=[]
  history.forEach((row,index)=>{
    const reason=compareInvoice(candidate,row)
    if(reason!=='clear')matches.push({index,reason})
  })
  return matches.sort((a,b)=>Number(b.reason==='same-key')-Number(a.reason==='same-key')||a.index-b.index)
}
