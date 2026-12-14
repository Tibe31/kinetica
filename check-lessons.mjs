import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']})
try{
 const page=await b.newPage({viewport:{width:1366,height:900}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(7500)
 await page.goto('http://127.0.0.1:8765/#studente')
 await page.waitForSelector('#weights')
 for(let i=0;i<7;i++){
  await page.click('[data-step="'+i+'"]')
  assert.equal(await page.locator('#levels .study[open]').count(),0)
  await page.locator('.study:has(.source)>summary').click()
  await page.locator('.source button').click()
  assert.match(await page.innerText('.source pre'),/import /)
  await page.click('#handout')
  await page.waitForSelector('#wholeNote')
  assert.ok((await page.innerText('.note')).includes('#tappa-'+(i+1)))
  await page.click('#close')
 }
 await page.click('[data-step="4"]')
 await page.click('#weights>summary')
 await page.waitForSelector('#probe output')
 const initial=await page.innerText('#probe output')
 await page.check('#probe input[type=checkbox]')
 assert.notEqual(await page.innerText('#probe output'),initial)
 await page.locator('#weights').scrollIntoViewIfNeeded()
 await page.screenshot({path:'study.jpg'})
 await page.click('#handout')
 await page.waitForSelector('.note')
 assert.match(await page.innerText('.note'),/Imparare dal maestro/)
 await page.click('#backNotes')
 assert.equal(await page.locator('#noteList .item').count(),34)
 await page.click('#close')
 await page.setViewportSize({width:390,height:850})
 assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth))
 await page.click('#all')
 for(let i=0;i<8;i++){
  await page.click('#cards [data-id="'+i+'"]')
  const sections=page.locator('#lessonTopics .topic')
  assert.equal(await sections.count(),3)
  for(const s of await sections.all()){
   await s.locator('summary').first().click()
   await s.locator('summary').last().click()
   await s.locator('button').click()
   assert.ok((await s.locator('output').innerText()).length)
  }
  await page.click('#moduleNote')
  await page.waitForSelector('.note')
  assert.ok((await page.innerText('.note')).includes('#modulo-'+(i+1)))
  await page.click('#close')
 }
 assert.deepEqual(errors,[])
 console.log('7 chapters, weights, 24 exercises, mobile OK')
} finally {await b.close()}
