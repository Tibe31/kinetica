import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage()
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(10000)
 await page.goto(new URL('./Kinetica.html#home',import.meta.url).href)
 const read=()=>page.innerText('#readout')
 const numbers=()=>page.innerText('.signalValues')
 const jump=label=>page.getByRole('button',{name:label,exact:true}).click()
 for(const width of [1366,320]){
  await page.setViewportSize({width,height:850})
  await page.click('#explore');await page.click('#launch')

  const change=(index,v)=>page.locator('#console label input').nth(index).fill(String(v))
  for(const id of [0,1,2,4,5,6]){
   await page.selectOption('#demo',String(id))
   await jump('Sperimenta')
   if(id===0){
    await jump('Metà gesto')
    assert.match(await numbers(),/60,0°/)
    await change(0,180)
    assert.match(await read(),/oltre il limite/)
    await page.selectOption('#axis','right_knee')
    assert.match(await numbers(),/180,0°/)
   }
   if(id===1){
    await jump('Posa finale')
    assert.match(await numbers(),/1,50 m/)
    await change(1,40)
    assert.match(await numbers(),/0,75 m/)
   }
   if(id===2){
    await jump('Fine percorso')
    await change(2,0)
    assert.match(await numbers(),/1,40 m/)
   }
   if(id===4){
    const event=j=>page.click('.delayEvents button[data-event="'+j+'"]')
    const result=()=>page.innerText('.delayResult')
    await event(5)
    assert.match(await read(),/ricevuto.*39 ms/s)
    for(const [hz,delay] of [[100,29],[200,29],[10,119],[50,39]]){
     await change(1,hz)
     assert.ok((await result()).endsWith(delay+' ms'))
    }
    for(const [press,delay] of [[19,27],[20,26],[21,45],[0,26]]){
     await change(0,press)
     assert.ok((await result()).endsWith(delay+' ms'))
    }
    await change(1,10)
    await change(3,65)
    await change(2,50)
    await change(0,100)
    await event(6)
    assert.equal(await page.inputValue('#seek'),'5700')
    assert.match(await read(),/Braccio alzato/)
    await change(3,0)
    await event(4)
    assert.match(await read(),/Invio.*Arrivo/)
   }
   if(id===5){
    await jump('Fine percorso')
    await change(0,100)
    await change(1,0)
    assert.match(await numbers(),/2,00 m/)
    await change(1,3)
    assert.match(await numbers(),/0,50 m/)
   }
   if(id===6){
    await jump('Dopo τ')
    assert.match(await read(),/63,2%/)
   }
   await jump('Approfondisci')
   assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth),'layout '+width+' demo '+id)
   assert.doesNotMatch(await page.innerText('#console'),/undefined|NaN/)
  }
  await page.selectOption('#demo','3')
  assert.equal(await page.inputValue('#signalJoint'),'17')
  assert.equal(await page.locator('#signalJoint option').count(),26)
  await jump('1,60 s')
  assert.match(await numbers(),/94,0°.*1,641 rad.*94,0°/s)
  assert.match(await read(),/motor_state\[18\]/)
  await jump('Approfondisci')
  assert.match(await page.innerText('.signalExplain'),/left_elbow/)
  await jump('Sperimenta')
  for(const [index,slot] of [[3,3],[14,15],[23,26],[25,30]]){
   await page.selectOption('#signalJoint',String(index))
   assert.ok((await read()).includes('motor_state['+slot+']'))
   assert.doesNotMatch(await page.innerText('#console'),/undefined|NaN/)
  }
  assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth))
  await page.selectOption('#demo','7')
  await jump('Prima')
  assert.match(await numbers(),/66,0°.*66,0°.*0 ms/s)
  await jump('Durante')
  assert.match(await numbers(),/94,0°.*66,0°.*700 ms/s)
  assert.match(await read(),/Dato scaduto/)
  await page.fill('#seek','1100')
  assert.match(await read(),/ancora valido/)
  await page.fill('#seek','1101')
  assert.match(await read(),/Dato scaduto/)
  await jump('Al ritorno')
  assert.match(await read(),/Ricezione ripresa/)
  assert.match(await numbers(),/106,0°.*106,0°.*0 ms/s)
  await page.fill('#seek','1600')
  await jump('Sperimenta')
  await page.locator('#console label input').first().fill('0')
  assert.match(await read(),/Nessuna interruzione/)
  assert.match(await numbers(),/94,0°.*94,0°.*0 ms/s)
  await jump('Approfondisci')
  assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth))
  const before=await page.inputValue('#seek')
  await page.click('#learn')
  assert.match(await page.innerText('article .subject'),/Diagnostica/)
  await page.click('#close')
  await page.waitForFunction(()=>!location.hash.startsWith('#modulo-'))
  assert.equal(await page.inputValue('#seek'),before)
  await page.click('#leave')
  assert.ok(await page.isVisible('#explore'))
  console.log(width,'OK')
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
