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
  await page.waitForSelector('[data-step="'+i+'"][aria-current="step"]')
  assert.equal(await page.locator('#levels .study[open]').count(),0)
  await page.locator('.study:has(.source)>summary').click()
  await page.locator('.source button').click()
  assert.match(await page.innerText('.source pre'),/import /)
  await page.click('#chapter .pathDeep > summary');await page.click('#chapter .technical summary')
  assert.ok((await page.innerText('#chapter .technical')).length>400)
  assert.equal(await page.locator('#chapter .technical a').count(),0)
  assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth))
 }
 await page.click('[data-step="4"]')
 await page.click('#weights>summary')
 await page.waitForSelector('#probe output')
 const initial=await page.innerText('#probe output')
 await page.check('#probe input[type=checkbox]')
 assert.notEqual(await page.innerText('#probe output'),initial)
 await page.locator('#weights').scrollIntoViewIfNeeded()
 await page.screenshot({path:'study.jpg'})
 await page.locator('#learning').screenshot({path:'.local/guide.png'})
 await page.setViewportSize({width:390,height:850})
 assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth))
 await page.selectOption('#stepSelect','3')
 await page.waitForURL(/tappa-4$/)
 await page.click('#chapter .pathDeep > summary');await page.click('#chapter .technical summary')
 await page.waitForSelector('#chapter table')
 assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth))
 await page.evaluate(()=>window.scrollTo(0,0))
 await page.screenshot({path:'.local/guide-mobile.png'})
 await page.click('nav [data-page=courses]')
 for(let i=0;i<8;i++){
  await page.click('#cards [data-id="'+i+'"]')
  const sections=page.locator('#lessonTopics .topic')
  assert.equal(await sections.count(),3)
  if(i===3||i===4)await page.click('.lessonRail [data-part="2"]')
  const example=page.locator('.controllerReading')
  if(i===3){
   assert.match(await example.innerText(),/obs\[14\] = 0,09523/)
   await example.locator('select').selectOption({index:1})
   assert.match(await example.innerText(),/self.idl\[23\] = 26/)
   assert.match(await example.innerText(),/motor_cmd\[26\].*0,00467/)
  }
  if(i===4){
   assert.equal(await example.locator('.chosen td').first().innerText(),'20')
   await example.locator('input').fill('21')
   assert.equal(await example.locator('.chosen td').first().innerText(),'40')
   assert.match(await example.innerText(),/legge B a 25 ms/)
  }
  if(i===5){
   await page.click('#close')
   await page.click('#cards [data-id="10"]')
   await page.click('.lessonRail [data-part="2"]')
   assert.match(await example.locator('.teacherSource').textContent(),/np.testing.assert_allclose/)
   const output=example.locator('pre[aria-live]')
   assert.match(await output.innerText(),/0,24208 rad/)
   await example.locator('input').fill('0')
   assert.match(await output.innerText(),/0,26502 rad/)
   await page.click('#close')
   await page.click('#cards [data-id="5"]')
  }
  if(i<7)assert.equal(await page.getAttribute('#next button','data-id'),String([1,2,3,4,9,11,7][i]))
  await page.click('.lessonRail [data-part="0"]')
  for(const s of await sections.all()){
   await s.locator('summary').first().click()
   await s.locator('summary').last().click()
   await s.locator('button').click()
   assert.ok((await s.locator('output').innerText()).length)
  }
  await page.click('.lessonRail [data-part="2"]')
  for(const entry of await page.locator('#lessonTopics .technical').all()){
   await entry.locator('summary').click()
   assert.ok((await entry.innerText()).length>300)
   assert.equal(await entry.locator('a').count(),0)
  }
  await page.click('#close')
 }
 assert.deepEqual(errors,[])
 console.log('7 chapters, weights, 24 exercises, mobile OK')
} finally {await b.close()}
