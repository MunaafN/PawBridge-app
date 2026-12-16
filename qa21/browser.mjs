import {chromium} from 'playwright'
import {serve,write,executablePath} from './server.mjs'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
const require=createRequire(import.meta.url)
await serve(async url=>{
 const browser=await chromium.launch({executablePath})
 const runs=[]
 try{
 for(const [width,height] of [[320,740],[390,844],[768,1024],[1440,960]]){
 const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'})
 p.setDefaultTimeout(4000)
 const run={width,height,browser:browser.version(),passed:[],errors:[],scans:[]}
 runs.push(run)
 p.on('pageerror',e=>run.errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400)run.errors.push(r.status()+' '+new URL(r.url()).pathname)})
 const btn=name=>p.getByRole('button',{name,exact:typeof name==='string'})
 const click=name=>btn(name).click()
 const fill=async (name,value)=>p.getByRole('spinbutton',{name}).fill(value)
 const see=async text=>p.getByText(text,{exact:true}).first().waitFor()
 const pass=label=>run.passed.push(label)
 const scan=async view=>{
 if(![390,1440].includes(width))return
 await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
 run.scans.push(await p.evaluate(async view=>{
 const a=await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})
 return {view,version:a.testEngine.version,passedRules:a.passes.length,manualReview:a.incomplete.map(v=>v.id),violations:a.violations.map(v=>({id:v.id,impact:v.impact,help:v.help,nodes:v.nodes.map(n=>({target:n.target,reason:n.failureSummary}))}))}
 },view))
 }
 try{
 await p.goto(url,{waitUntil:'networkidle'})
 await see('3 pets')
 await btn('Receipts (0)').waitFor()
 await see('Review Milo’s care')
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true)
 run.outside=await p.evaluate(()=>Array.from(document.querySelectorAll('button,input,select,a')).filter(el=>{const r=el.getBoundingClientRect();return r.width>2&&(r.right>innerWidth+1||r.left< -1)}).map(el=>el.innerText.slice(0,40)))
 assert.deepEqual(run.outside,[])
 pass('Home loads, three pets, controls within viewport')
 await p.screenshot({path:'evidence/home-'+width+'.png',fullPage:width===390})
 await scan('Planner')
 await click('Cats')
 await p.getByRole('heading',{level:2,name:'Luna',exact:true}).waitFor()
 await p.getByLabel('Filter by location').selectOption({label:'Penang'})
 await see('No pets match these filters')
 await click('Show all pets')
 await p.getByLabel('Sort pets').selectOption({label:'Lowest gift'})
 await p.getByRole('heading',{level:2,name:'Luna',exact:true}).waitFor()
 await p.getByLabel('Sort pets').selectOption({label:'Due soonest'})
 pass('Filter, empty state, reset and sort')
 await click('View itemized bill')
 const dialog=p.getByRole('dialog')
 for(const text of ['RM22','RM13','RM35'])await dialog.getByText(text,{exact:true}).waitFor()
 await p.keyboard.press('Escape')
 await dialog.waitFor({state:'hidden'})
 pass('Milo invoice and keyboard dismissal')
 for(const [name,values] of [[/PawBridge Optimized/,['RM40','Luna','Pepper']],[/Earliest Deadline/,['Milo','RM35','RM18','RM17']]]){
 const text=await btn(name).innerText()
 for(const value of values)assert.ok(text.includes(value),value)
 }
 pass('Two allocation policies show expected cases and amounts')
 await click('Limit gift to RM10')
 await see('Your RM10 limit is RM8 short.')
 await click('Custom')
 await fill(/Gift limit/,'0')
 assert.equal(await p.getByRole('spinbutton',{name:/Gift limit/}).getAttribute('aria-invalid'),'true')
 await fill(/Gift limit/,'18')
 assert.equal(await p.getByRole('spinbutton',{name:/Your gift ceiling/}).inputValue(),'18')
 pass('Shortfall, invalid zero and custom gift synchronization')
 await click('Review Milo’s care')
 for(const text of ['RM18','RM17','RM35'])await dialog.getByText(text,{exact:true}).waitFor()
 await scan('Review')
 if(width===1440)await p.screenshot({path:'evidence/review.png'})
 await click('Cancel')
 await btn('Receipts (0)').waitFor()
 await see('3 pets')
 pass('Review split and cancel without receipt')
 await click('Review Milo’s care')
 await click('Confirm simulation')
 await btn('Receipts (1)').waitFor()
 await p.reload({waitUntil:'networkidle'})
 await btn('Receipts (1)').waitFor()
 assert.match(await p.locator('main').innerText(),/Milo/)
 await scan('Receipts')
 if(width===1440)await p.screenshot({path:'evidence/receipt.png'})
 await click('Planner')
 await see('2 pets')
 assert.equal(await p.getByRole('spinbutton',{name:/Demo sponsor balance/}).inputValue(),'3')
 pass('Confirm, reload receipt, two open cases and RM3 left')
 await click('Reset demo')
 await see('3 pets')
 await btn('Receipts (0)').waitFor()
 assert.equal(await p.getByRole('spinbutton',{name:/Demo sponsor balance/}).inputValue(),'20')
 pass('Reset restores initial state')
 }catch(e){run.errors.push(e.message.slice(0,450));await p.screenshot({path:'evidence/failure-'+width+'.png'})}
 console.log(width,run.passed.length,run.errors,run.scans.map(s=>s.violations.map(v=>[v.id,v.nodes.length])))
 write('browser',runs)
 await p.close()
 }
 if(runs.some(r=>r.errors.length))process.exitCode=1
 }finally{await browser.close()}
})
