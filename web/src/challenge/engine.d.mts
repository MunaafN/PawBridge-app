export type Track = 'care'|'food'
export type Cap = 50|75|100
export type Hours = 24|72|168
export type Policy = 'flat'|'tier'
export interface State { track:Track; cap:Cap; policy:Policy; ends:number; donor:number; version:number }
export interface Quote { gift:number; match:number; unused:number; total:number; next:State }
export const tracks:Record<Track,[string,number][]>
export function create(track:Track,cap:Cap,hours:Hours,now?:number,policy?:Policy):State
export function matched(d:number,cap:Cap,policy:Policy):number
export function summary(s:State):{sponsor:number;total:number;remaining:number;bills:{label:string;goal:number;funded:number}[]}
export function preview(s:State,amount:number,now?:number):Quote
