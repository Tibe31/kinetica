import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1366,height:900}})
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 page.setDefaultTimeout(9000)
 await page.goto(new URL('./Kinetica.html#courses',import.meta.url).href)
 let count=0
 for(let id=0;id<24;id++){
  if(id===8)continue
  await page.click('#cards [data-id="'+id+'"]')
  await page.click('.lessonRail button[data-part="1"]')
  const tabs=page.locator('.labOptions button')
  for(let n=0;n<Math.max(1,await tabs.count());n++){
   if(n)await tabs.nth(n).click()
   await page.click('.pairGuide summary')
   let frame
   for(const button of await page.locator('.pairButtons button').all()){
    await button.click()
    assert.equal(await button.getAttribute('aria-pressed'),'true','pair '+id+' / '+n)
    const k=await page.inputValue('.labSeek')
    if(frame)assert.equal(k,frame)
    frame=k
    assert.doesNotMatch(await page.innerText('.labBoard'),/NaN|undefined/)
   }
   count++
  }
  await page.click('#close')
 }
 assert.equal(count,28)
 assert.deepEqual(errors,[])
 console.log(count,'confronti OK')
 await page.click('#cards [data-id="4"]')
 await page.click('.lessonRail button[data-part="1"]')
 await page.locator('#lab input').last().fill('21')
 await page.click('.apply')
 assert.match(await page.innerText('.delayResult'),/66 − 21 = 45 ms/)
 await page.click('#leave')
 await page.click('#labToggle');await page.click('#start')
 for(let j=0;j<7;j++){
  await page.click('#road [data-step="'+j+'"]')
  await page.click('.prediction summary')
  assert.ok((await page.innerText('.prediction details p')).length>100)
 }
 assert.deepEqual(errors,[])
 console.log('Sette tappe OK')
}finally{await browser.close()}
