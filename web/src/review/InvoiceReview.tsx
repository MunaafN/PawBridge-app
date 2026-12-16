import {screenInvoice} from './screen.mjs'
import type {ReviewRow,ReviewReason} from './screen.mjs'
const reasons:Record<ReviewReason,string>={
  'same-key':'The invoice references match after formatting is removed. Different providers can reuse numbers.',
  'one-edit':'One character differs and the pet, shelter and expense type match. These could be separate visits.',
  incomplete:'The comparison record has an incomplete reference. Check it manually.'
}
export default function InvoiceReview({candidate,history}:{candidate:ReviewRow;history:readonly ReviewRow[]}) {
  let matches
  try {matches=screenInvoice(candidate,history)}
  catch {return <p role="status">Check the invoice reference and local history before reviewing.</p>}
  return <section className="pb-review" aria-label="Invoice comparison">
    <h3>Invoice comparison</h3>
    <p role="status">{matches.length===0?'No similar reference found in this browser. This does not verify the bill.':matches.length+' local record(s) to check. Similarity alone cannot establish a duplicate.'}</p>
    {matches.length>0&&<>
      <p>Compare the issuer, invoice date and service before deciding. If unsure, leave this case pending.</p>
      <ul>{matches.map(({index,reason})=>{
        const item=history[index]
        return <li key={index} style={{overflowWrap:'anywhere'}}>
          <strong>{item.invoice || 'Missing reference'} · {item.shelter}</strong>
          <p>{item.pet} · {item.category}</p>
          <p>{reasons[reason]}</p>
        </li>
      })}</ul>
    </>}
    <small>Simulation only. Uses fictional records on this device. No external verification.</small>
  </section>
}
