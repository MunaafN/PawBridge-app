import {chromium} from 'playwright'
import {serve,executablePath} from './server.mjs'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
const require=createRequire(import.meta.url)
const issues=[]
await serve(async base=>{
  const browser=await chromium.launch({executablePath})
  let views=0, scans=0
  try {
    for(const width of [320,375,390,430,768,1024,1280,1440,1920]){
      const p=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'})
      p.setDefaultTimeout(8000)
      p.on('pageerror',e=>issues.push(e.message))
      p.on('response',r=>{if(r.status()>=400)issues.push(r.url())})
      for(const route of ['explore','planner','challenge','shelter','sponsor','receipts','how-it-works']){
        await p.goto(base+'#/'+route)
        await p.locator('main').waitFor()
        if(route==='how-it-works'){
          await p.getByRole('button',{name:'Expand all'}).click()
          await p.getByText('80.8%',{exact:true}).waitFor()
          await p.getByText('0.7185',{exact:true}).waitFor()
          await p.getByText('6.196',{exact:true}).waitFor()
          await p.locator('.recharts-wrapper svg').first().waitFor()
          if([390,1440].includes(width)){
            await p.addScriptTag({path:require.resolve('axe-core/axe.min.js')})
            const violations=await p.evaluate(async()=> (await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations.map(v=>[v.id,v.nodes[0].target]))
            if(violations.length)issues.push({width,violations})
            scans++
          }
        }
        if(route==='sponsor')await p.locator('#sponsor-heading').waitFor()
        await p.waitForTimeout(150)
        const problems=await p.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,broken:[...document.images].filter(i=>i.complete&&!i.naturalWidth).length}))
        if(problems.overflow>0||problems.broken)issues.push({width,route,problems})
        views++
      }
      await p.close()
    }
    console.log(JSON.stringify({views,scans,issues}))
    assert.deepEqual(issues,[])
  }finally{await browser.close()}
})
