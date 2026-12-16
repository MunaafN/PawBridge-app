import {summary} from '../challenge/engine.mjs'
// Check internal accounting only. This cannot authenticate a room or its sponsor.
export function checkReport(state,totals) {
  if(!state||!totals||!['flat','tier'].includes(state.policy)||!['care','food'].includes(state.track)||
    ![50,75,100].includes(state.cap)||!Number.isSafeInteger(state.donor)||state.donor<0||
    state.donor>200-state.cap||!Number.isSafeInteger(state.version)||state.version<Math.ceil(state.donor/100)||
    state.version>state.donor||!Number.isSafeInteger(state.ends)||state.ends<=0)return false
  const expected=summary(state)
  if(!Array.isArray(totals.bills)||totals.bills.length!==expected.bills.length)return false
  return totals.sponsor===expected.sponsor && totals.remaining===expected.remaining &&
    totals.total===state.donor+expected.sponsor && totals.total<=200 &&
    expected.bills.every((b,i)=>totals.bills[i]?.goal===b.goal&&totals.bills[i]?.funded===b.funded&&totals.bills[i]?.label===b.label) &&
    totals.bills.reduce((n,b)=>n+b.funded,0)===totals.total
}
