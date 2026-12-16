type Rows = ReadonlyArray<readonly [number, number]>;
export function fairQuote(rows:Rows,gift:number,pool:number,skips?:readonly number[]):{
  ids:number[]; total:number; match:number; donor:number; unused:number;
};
export function nextSkips(rows:Rows,skips:readonly number[],gift:number,pool:number,selected:readonly number[],restricted?:boolean):(number|null)[];
