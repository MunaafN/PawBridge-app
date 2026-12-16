import {recommend} from './recommend.mjs'
export function compareUrgent(cases:Parameters<typeof recommend>[0],gift:number,pool:number,species:'dog'|'cat'):{ranked:ReturnType<typeof recommend>;adjusted:ReturnType<typeof recommend>}
