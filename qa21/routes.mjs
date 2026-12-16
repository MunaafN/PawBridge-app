// Run with the separate qa20 dependencies installed. No Vercel API is used.
import { createRequire } from 'node:module'
import { writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { serve, executablePath } from './server.mjs'
const { chromium } = createRequire(new URL('./package.json', import.meta.url))('playwright')
const log = []
await serve(async url => {
  const browser = await chromium.launch({ executablePath })
  try {
    for (const [width, height, dpr] of [[390,844,2], [1440,960,1]]) {
      const page = await browser.newPage({viewport:{width,height}, deviceScaleFactor:dpr})
      page.setDefaultTimeout(8000)
      const checked = []
      const errors = []
      page.on('pageerror', e => errors.push(e.message))
      page.on('response', r => { if (r.status() >= 400) errors.push(r.status()+' '+new URL(r.url()).pathname) })
      const button = name => page.getByRole('button', {name,exact:true})
      const requests = () => page.evaluate(() => performance.getEntriesByType('resource').map(item => new URL(item.name).pathname))
      await page.goto(url,{waitUntil:'networkidle'})
      const home = await requests()
      assert.equal(home.some(path=>/BarChart-|FundingBreakdownChart-|HowItWorksSection-|SponsorDashboard-/.test(path)),false)
      checked.push('Chart and secondary routes absent from initial requests')
      assert.equal(home.filter(path=>path.endsWith('.webp')).length,1)
      assert.ok(home.some(path=>path.includes(dpr===2?'care-retina-':'care-small-')))
      checked.push('Single matching portrait asset for device density')
      const compare = page.getByRole('heading',{name:'Funding breakdown comparison (RM)'})
      await compare.scrollIntoViewIfNeeded()
      await page.locator('.recharts-wrapper svg').first().waitFor()
      assert.ok((await requests()).some(path=>path.includes('FundingBreakdownChart-')))
      checked.push('Chart renders on approach')
      await button('Sponsor').click()
      await page.locator('#sponsor-heading').waitFor()
      await page.locator('.recharts-wrapper svg').first().waitFor()
      checked.push('Sponsor dashboard loads with chart')
      await button('Explore monthly costs').click()
      await page.waitForFunction(()=>document.activeElement?.id==='funding-costs')
      assert.match(await page.locator('#funding-costs').innerText(),/RM438.00/)
      checked.push('Monthly costs opens with focus and expected balance')
      await page.reload()
      await page.waitForFunction(()=>document.activeElement?.id==='funding-costs')
      checked.push('Direct reload restores focus')
      await page.goto(url+'#/how-it-works#urgent-experiment')
      await page.waitForFunction(()=>document.activeElement?.id==='urgent-experiment')
      checked.push('Urgent experiment deep link')
      await button('Planner').click()
      await button('Review Milo’s care').waitFor()
      assert.deepEqual(errors,[])
      checked.push('Return to planner without page or HTTP errors')
      log.push({width,height,dpr,home,checked})
      console.log(width,checked.length,'checks passed')
      await page.close()
    }
    const recovery = await browser.newPage()
    recovery.setDefaultTimeout(6000)
    await recovery.route('**/SponsorDashboard-*.js', route => route.abort())
    await recovery.goto(url)
    await recovery.getByRole('button',{name:'Sponsor',exact:true}).click()
    await recovery.getByRole('button',{name:'Reload page'}).waitFor()
    await recovery.getByRole('button',{name:'Planner',exact:true}).click()
    await recovery.getByRole('button',{name:'Review Milo’s care'}).waitFor()
    log.push({checked:['Blocked Sponsor module shows a recovery option and leaves Planner available']})
    writeFileSync(new URL('evidence/routes.json',import.meta.url),JSON.stringify(log,null,2))
  } finally {await browser.close()}
})
