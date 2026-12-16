import {serve,write,executablePath} from './server.mjs'
import lighthouse from 'lighthouse'
import {chromium} from 'playwright'
import {createServer} from 'node:net'
await serve(async url=>{
 const results=[]
 for(let i=0;i<3;i++){
 const socket=createServer()
 await new Promise(r=>socket.listen(0,'127.0.0.1',r))
 const {port}=socket.address()
 await new Promise(r=>socket.close(r))
 const browser=await chromium.launch({executablePath,args:['--remote-debugging-port='+port]})
 try{
 const {lhr}=await lighthouse(url,{port,onlyCategories:['performance','accessibility'],logLevel:'error',output:'json'})
 if(lhr.runtimeError)throw Error(lhr.runtimeError.message)
 const metrics=Object.fromEntries(['first-contentful-paint','largest-contentful-paint','total-blocking-time','cumulative-layout-shift','speed-index','total-byte-weight'].map(k=>[k,lhr.audits[k].numericValue]))
 const scores=Object.fromEntries(Object.entries(lhr.categories).map(([k,v])=>[k,Math.round(v.score*100)]))
 const findings=Object.values(lhr.audits).filter(x=>x.score!==null&&x.score<1).map(x=>[x.id,x.displayValue])
 results.push({version:lhr.lighthouseVersion,browser:browser.version(),form:lhr.configSettings.formFactor,method:lhr.configSettings.throttlingMethod,scores,metrics,findings,warnings:lhr.runWarnings})
 console.log(i,scores,metrics)
 write('lighthouse',results)
 }finally{await browser.close()}
 }
})
