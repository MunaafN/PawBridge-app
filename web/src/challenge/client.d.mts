import type {State,Track,Cap,Hours,Policy,Quote} from './engine.mjs'
export {preview,summary} from './engine.mjs'
export type Prepared={id:string;quote:Quote;body:{action:'pledge';nonce:string;amount:number;version:number}}
export type Receipt=Omit<Quote,'next'>&{number:number}
export function createRoom(track?:Track,cap?:Cap,hours?:Hours,policy?:Policy):Promise<{id:string;state:State}>
export function readRoom(id:string):Promise<{state:State}>
export function prepare(id:string,state:State,amount:number):Prepared
export function confirmPledge(p:Prepared):Promise<{state:State;receipt:Receipt;replayed?:boolean}>
export function challengeCard(id:string,state:State):string
