import {spawnSync} from 'node:child_process'
import {mkdirSync,writeFileSync,readFileSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'
import {quote} from '../planner.mjs'
import assert from 'node:assert/strict'
process.chdir(import.meta.dirname)
mkdirSync('evidence',{recursive:true})
const write=(file,object)=>writeFileSync('evidence/'+file+'.json',JSON.stringify(object,null,2))
const checks=[]
for(const command of ['npm run build --prefix web','npm run lint --prefix web','npm test --prefix web',...readdirSync('..').filter(n=>/^(test.*|check-quotes)\.mjs$/.test(n)).sort().map(n=>'node '+n)]){
 const result=spawnSync(command,{cwd:'..',shell:true,encoding:'utf8',env:{...process.env,NO_COLOR:'1'},timeout:180000,maxBuffer:1e7})
 const log=[result.stdout,result.stderr,result.error?.message].filter(Boolean).join('\n').replaceAll(process.cwd().slice(0,-5),'<project>').replace(/\x1b\[[0-9;]*m/g,'').replace(/^npm warn Unknown env config.*$/gm,'').trim()
 checks.push({command,exit:result.status,log:log.slice(-5000)})
 console.log(command,result.status)
 write('checks',checks)
 if(result.status!==0)process.exit(1)
}
const root='../web/dist/'
const files=readdirSync(root,{recursive:true,withFileTypes:true}).filter(x=>x.isFile()).map(x=>{
 const bytes=readFileSync(x.parentPath+'/'+x.name)
 return {file:x.name,bytes:bytes.length,gzip:gzipSync(bytes).length,sha256:createHash('sha256').update(bytes).digest('hex')}
})
write('build',{node:process.version,platform:process.platform,files})
let seed=20261216
const random=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
const results=[]
for(const size of [3,12,50,100]){
 const times=[]
 for(let i=-5;i<50;i++){
 const rows=Array.from({length:size},()=>[5+random(116),1+random(14)])
 const start=performance.now(),q=quote(rows,1000,1000),elapsed=performance.now()-start
 assert.equal(new Set(q.ids).size,q.ids.length)
 assert.equal(q.ids.reduce((a,id)=>a+rows[id][0],0),q.total)
 assert.equal(q.match,Math.min(1000,Math.floor(q.total/2)))
 assert.equal(q.donor+q.match,q.total)
 assert.ok(q.donor<=1000&&q.donor>=0)
 if(i>=0)times.push(elapsed)
 }
 const sorted=[...times].sort((a,b)=>a-b)
 results.push({size,medianMs:(sorted[24]+sorted[25])/2,p95Ms:sorted[47],rawMs:times})
}
write('timings',results)
