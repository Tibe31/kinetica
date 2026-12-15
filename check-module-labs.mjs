import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1440,height:1030}})
 page.setDefaultTimeout(12000)
 const errors=[]
 page.on('console',m=>{if(m.type()==='error')console.log(m.text())})
 page.on('pageerror',err=>{errors.push(err.message);console.error(err.message)})
 page.on('request',req=>{if(req.url().startsWith('http'))errors.push(req.url())})
 await page.goto(new URL('./Kinetica.html#courses',import.meta.url).href)
 const read=()=>page.innerText('.labNumbers')
 for(let i=0;i<8;i++){
  await page.setViewportSize({width:1440,height:1030})
  await page.click('#cards [data-id="'+i+'"]')
  const board=page.locator('.labBoard')
  await page.click('.labJump')
  assert.ok(await board.isVisible())
  await page.waitForSelector('.labStage canvas')
  await page.waitForFunction(()=>document.querySelector('.labStage canvas').width>100)
  assert.equal(await page.locator('.labDetail details').count(),2)
  if(i===2)assert.match(await read(),/11,17.*6,00/s)
  if(i===3){
   assert.match(await read(),/0,3952/)
   await page.selectOption('.labSettings select',{index:23})
   assert.match(await page.innerText('.labFlow'),/motor_state\[26\].*action\[23\]/s)
  }
  if(i===4)assert.match(await read(),/3,66 s/)
  if(i===5){
   await page.fill('.labSettings input','0')
   const a=await read()
   await page.fill('.labSeek','100')
   assert.equal((await read()).split('scontata').at(-1),a.split('scontata').at(-1))
  }
  await page.fill('.labSeek','50')
  if(i===7)assert.match(await read(),/420 ms.*scaduto/s)
  await page.locator('.labStage').screenshot({path:'.local/stage-'+i+'.png'})
  await page.click('.labStep')
  assert.equal(await page.inputValue('.labSeek'),'51')
  await page.click('.labPlay')
  await page.waitForFunction(()=>+document.querySelector('.labSeek').value>=53)
  await page.click('.labPlay')
  await page.click('.labReset')
  assert.equal(await page.inputValue('.labSeek'),'0')
  await page.locator('.labGuides input').uncheck()
  for(const control of await page.locator('.labSettings input').all()){
   await control.fill(await control.getAttribute('min'))
   await control.fill(await control.getAttribute('max'))
  }
  await page.fill('.labSeek','100')
  assert.doesNotMatch(await read(),/NaN|Infinity|undefined/)
  await page.setViewportSize({width:320,height:820})
  await page.click('.labDetail summary')
  assert.ok(await page.locator('dialog').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
  await page.click('#close')
  console.log('Modulo '+(i+1)+' OK')
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
