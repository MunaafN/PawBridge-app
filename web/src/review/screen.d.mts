export type ReviewRow={invoice:string;pet:string;shelter:string;category:string}
export type ReviewReason='same-key'|'one-edit'|'incomplete'
export function compareInvoice(a:ReviewRow,b:ReviewRow):ReviewReason|'clear'
export function screenInvoice(candidate:ReviewRow,history:readonly ReviewRow[]):{index:number;reason:ReviewReason}[]
