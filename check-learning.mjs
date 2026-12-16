import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1366,height:900}})
 const errors=[]
 page.on('pageerror',err=>{errors.push(err.message);console.error(err.message)})
 page.setDefaultTimeout(10000)
 await page.goto(new URL('./Kinetica.html#courses',import.meta.url).href)
 const cards=page.locator('#cards button')
 assert.equal(await cards.count(),24)
 assert.deepEqual(await cards.evaluateAll(els=>els.map(el=>Number(el.dataset.id))),[8,0,1,2,3,4,9,10,5,11,12,13,14,15,6,7,16,17,18,19,20,21,22,23])
 await cards.nth(6).click()
 for(let n=6;n<=13;n++){
  assert.match(await page.innerText('#label'),new RegExp('MODULO '+String(n).padStart(2,'0')))
  await page.click('.labJump')
  await page.waitForSelector('.labStage canvas')
  const select=page.locator('.labSettings select').first()
  const input=page.locator('.labSettings input').first()
  const read=()=>page.innerText('.labNumbers')
  await page.fill('.labSeek','100')
  if(n===6){
   for(let j=0;j<5;j++){
    await select.selectOption({index:j})
    assert.match(await page.innerText('.labKey'),[/0,13/,/0,09/,/0,10/,/0,73/,/0,73/][j])
   }
  }
  if(n===7){await input.fill('2');assert.match(await read(),/0,7500/)}
  if(n===9){assert.match(await read(),/2,40/);await select.selectOption({index:1});assert.match(await read(),/-3,00/)}
  if(n===10){await select.selectOption({index:2});assert.match(await read(),/600 esempi/)}
  if(n===11){
   await page.fill('.labSeek','65')
   assert.match(await read(),/90°/)
   await input.fill('5')
   assert.match(await read(),/30°/)
  }
  if(n===12){await select.selectOption({index:1});assert.match(await read(),/destro/);await input.fill('75');assert.match(await read(),/Attesa/)}
  if(n===13){await page.fill('.labSeek','4');assert.match(await read(),/65 N/);await page.click('.labStep');assert.match(await read(),/Spinta 0 N/)
   await page.fill('.labSeek','100')
   assert.match(await read(),/17,95 cm/)
   await page.locator('.labSettings select').last().selectOption({index:0})
   assert.match(await read(),/Scarto massimo 0,00 cm/)}
  await page.click('.labReset')
  await page.click('.labPlay')
  await page.waitForFunction(()=>+document.querySelector('.labSeek').value>=2)
  await page.click('.labPlay')
  await page.click('.lessonRail button[data-part="2"]'); await page.click('#codeTopic > summary')
  await page.click('#execute')
  assert.ok((await page.innerText('#result')).length>0)
  await page.setViewportSize({width:320,height:800})
  await page.click('.lessonRail button[data-part="1"]'); await page.click('.labDetail summary')
  assert.ok(await page.locator('dialog').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
  await page.setViewportSize({width:1366,height:900})
  await page.click('.lessonRail button[data-part="3"]'); await page.click('#next button')
  console.log(n,'OK')
 }
 assert.match(await page.innerText('article h2'),/Sim-to-real/)
 await page.click('#close')
 await page.click('#search')
 await page.fill('input[type=search]','DAgger')
 await page.click('#results [data-id="12"]')
 assert.match(await page.innerText('#label'),/MODULO 10/)
 assert.deepEqual(errors,[])
}finally{await browser.close()}
