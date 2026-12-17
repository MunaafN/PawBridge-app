import { useState } from 'react'
import { estimate } from './model.mjs'
import './cost-explorer.css'

const fields = [
  ['Donors per 1,000 active users',0,1000],
  ['Each gift (RM)',1,1000],
  ['Monthly sponsor pool (RM)',0,1000000],
  ['Hosting and database (RM)',0,100000],
  ['Processing rate (%)',0,100],
  ['Fixed fee per gift (sen)',0,10000],
  ['Monthly review and support (RM)',0,100000],
] as const
const defaults = ['20','20','200','90','3','50','50']
const money = (s:number) => (s<0?'−':'')+'RM'+(Math.abs(s)/100).toFixed(2)
export default function CostExplorer() {
  const [values,setValues]=useState(defaults)
  const nums=values.map(Number)
  const invalid=fields.map(([,min,max],i)=>values[i].trim()==='' || !Number.isFinite(nums[i]) || nums[i]<min || nums[i]>max || (i===4?Math.abs(nums[i]*100-Math.round(nums[i]*100))>1e-8:!Number.isInteger(nums[i])))
  const [n,g,p,h,r,f,v]=nums
  const out=invalid.some(Boolean)?null:estimate(n,g,p,h,Math.round(100*r),f,v)
  return <section className="pb16" aria-label="Monthly funding scenarios">
    <h2>What could 1,000 visitors fund?</h2>
    <p>One month, 1,000 active users. These are illustrative assumptions. No money moves and nothing here changes a challenge or receipt.</p>
    <div className="pb16-layout">
      <div>
        <div className="pb16-actions">
          <button type="button" onClick={()=>setValues(['5','20','0','90','3','50','50'])}>Low uptake</button>
          <button type="button" onClick={()=>setValues(defaults)}>Reset example</button>
          <button type="button" onClick={()=>setValues(values.map((x,i)=>i===2?'0':x))}>Remove sponsor</button>
        </div>
        <div className="pb16-grid">{fields.map(([label,min,max],i)=>
          <label key={label}>{label}
            <input type="number" min={min} max={max} step={i===4?0.01:1} value={values[i]} aria-invalid={invalid[i]}
              onChange={e=>{const val=e.currentTarget.value;setValues(old=>old.map((x,j)=>i===j?val:x))}}/>
            {invalid[i]&&<small>Enter {i===4?'a percentage with up to two decimal places':'a whole number'} from {min} to {max}.</small>}
          </label>)}</div>
      </div>
      <div role="status" aria-live="polite" aria-atomic="true">
        {out?<><h3>{out.balanceSen<0?'Funding shortfall':'Balance after modeled costs'} · {money(Math.abs(out.balanceSen))}</h3>
        <dl>{[
          ['Donor share ('+(n/10).toFixed(1)+'% give)',money(out.donorSen)],
          ['Sponsor match used',money(out.sponsorSen)],
          ['Combined funding',money(out.donorSen+out.sponsorSen)],
          ['Processing fees',money(out.feeSen)],
          ['Total modeled costs',money(out.costSen)],
          ['First donor count covering costs',out.threshold===null?'Unreachable within 1,000':String(out.threshold)],
        ].map(([key,val])=><div key={key}><dt>{key}</dt><dd>{val}</dd></div>)}</dl></>:<p>Check the highlighted fields to see the estimate.</p>}
      </div>
    </div>
    <details><summary>How the estimate works</summary>
      <p>Each donor gives once. A separate monthly sponsor pool matches eligible gifts 1:1 until exhausted. This assumes sufficient eligible expenses across campaigns. Processing fees apply to donor gifts only. A sponsor transfer has no fee in this example.</p>
      <p>RM90 assumes US$20 hosting at an illustrative RM4.50 per US dollar with database usage inside its free allowance. Browser inference adds no paid API calls. Change these amounts to reflect actual bills. The estimate excludes refunds, taxes and other unmodeled costs. No conversion rate has been observed.</p>
      <p>A pilot would verify invoices, reserve the match, reconcile each successful payment and pay a verified shelter or care provider. Failed payments would release the reservation. All these steps are simulated or proposed.</p>
    </details>
  </section>
}
