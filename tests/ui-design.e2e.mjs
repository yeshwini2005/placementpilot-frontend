import { test } from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { chromium } from 'playwright'
import { createApp } from '../server/app.mjs'

test('redesigned workspace is responsive and navigation and password visibility work', {timeout:90000}, async () => {
  const app=await createApp({staticDir:'dist'})
  app.server.listen(0,'127.0.0.1')
  await once(app.server,'listening')
  const origin='http://127.0.0.1:'+app.server.address().port
  let browser
  try {
    browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE}:{})})
    const context=await browser.newContext({viewport:{width:390,height:844}})
    const page=await context.newPage()
    const errors=[]
    page.on('pageerror',error=>errors.push(error.message))
    async function checkWidth() {
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1), 'page must not scroll horizontally: '+page.url())
    }
    await page.goto(origin+'/register')
    await page.getByRole('heading',{name:'Create your account'}).waitFor()
    await checkWidth()
    await page.locator('input[name="name"]').fill('Responsive Student')
    await page.locator('input[name="email"]').fill('responsive@example.test')
    const password=page.locator('input[name="password"]')
    await password.fill('responsive-password')
    await page.getByRole('button',{name:'Show password'}).click()
    assert.equal(await password.getAttribute('type'),'text')
    await page.getByRole('button',{name:'Hide password'}).click()
    assert.equal(await password.getAttribute('type'),'password')
    await page.locator('input[name="confirmPassword"]').fill('responsive-password')
    await page.getByRole('button',{name:'Create Account'}).click()
    await page.getByRole('heading',{name:'Welcome, Responsive'}).waitFor()
    assert.equal(await page.locator('aside').getAttribute('inert'),'')
    await page.getByRole('button',{name:'Open navigation'}).click()
    await page.getByRole('navigation',{name:'Main navigation'}).getByRole('link',{name:'Applications'}).click()
    await page.getByRole('heading',{name:'Applications',exact:true}).waitFor()
    assert.equal(await page.locator('aside').getAttribute('inert'),'')
    // Populate the ephemeral test account to exercise non-empty layouts.
    const d='2027-12-01'
    const created=await context.request.post(origin+'/api/applications',{data:{company:'Example Studio',role:'Software Engineering Intern',status:'Online Assessment',appliedDate:'2026-12-29',deadline:d,notes:''}})
    assert.equal(created.status(),201)
    const interview=await context.request.post(origin+'/api/interviews',{data:{company:'Example Studio',role:'Software Engineering Intern',round:'Technical Interview',date:d,time:'10:30',mode:'Online',status:'Upcoming',notes:'',outcome:''}})
    assert.equal(interview.status(),201)
    const topic=await context.request.patch(origin+'/api/preparation/1/101',{data:{progress:100}})
    assert.equal(topic.status(),200)
    await page.goto(origin+'/dashboard')
    await page.getByRole('heading',{name:'Welcome, Responsive'}).waitFor()
    assert.match(await page.getByText('Overall progress',{exact:true}).locator('..').innerText(),/5%/)
    await page.goto(origin+'/preparation')
    await page.locator('main h1').waitFor()
    assert.match(await page.getByText('Overall Preparation',{exact:true}).locator('..').innerText(),/5%/)
    for (const width of [320,390,1440]) {
      await page.setViewportSize({width,height:900})
      for (const route of ['/dashboard','/applications','/interviews','/preparation','/profile','/settings','/applications/add','/interviews/add']) {
        await page.goto(origin+route)
        await page.locator('main h1').waitFor()
        await checkWidth()
      }
    }
    assert.equal(await page.locator('aside').getAttribute('inert'),null)
    await page.setViewportSize({width:390,height:844})
    await page.goto(origin+'/dashboard')
    await page.getByRole('button',{name:'Open navigation'}).click()
    await page.keyboard.press('Escape')
    await page.waitForFunction(()=>document.querySelector('aside').inert)
    assert.deepEqual(errors,[])
  } finally {
    if (browser) await browser.close()
    await new Promise(resolve=>app.server.close(resolve))
    await app.closeDatabase()
  }
})
