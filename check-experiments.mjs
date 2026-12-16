import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:390,height:850}})
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e)})
 page.setDefaultTimeout(9500)
 await page.goto('http://127.0.0.1:8765/#tappa-1')
 for(let i=0;i<7;i++){
  await page.selectOption('#stepSelect',String(i))
  await page.waitForURL(new RegExp('tappa-'+(i+1)+'$'))
  await page.check('[name=forecast][value=si]')
  await page.click('#experiment')
  await page.waitForSelector('#predictionResult button')
  console.log(i+1,await page.innerText('#predictionResult b'))
  await page.click('#predictionResult button')
  assert.ok(['Riprendi','Rivedi'].includes(await page.innerText('#playback')))
  if(i===0){
   assert.equal(await page.inputValue('#scrub'),'16')
   await page.click('#compareJump')
   await page.click('.pinRun')
  }
  if(i===1||i===6){
   await page.click('#compareJump')
   await page.waitForSelector('#replayBar.docked')
   assert.equal(await page.locator('.overlay polyline').count(),2)
   assert.match(await page.innerText('#comparison table'),/0,32 s/)
   assert.match(await page.innerText('#comparison table'),/Fissata/)
   if(i===1)assert.match(await page.innerText('#comparison table'),/1,12 s/)
   for(const metric of ['x','vx','z','tilt']){
    await page.selectOption('.compareHead select',metric)
    await page.click('.overlay')
    assert.ok(Math.abs(+await page.inputValue('#scrub')-150)<=1)
   }
   await page.selectOption('.compareHead select','z')
   await page.screenshot({path:'.local/compare-'+i+'.png'})
   await page.click('#follow')
   await page.click('#graphs')
   await page.locator('.tracks').scrollIntoViewIfNeeded()
   assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth))
   assert.ok((await page.locator('#playback').boundingBox()).y<50)
   await page.click('#playback')
   assert.equal(await page.innerText('#playback'),'Pausa')
   await page.click('#playback')
   await page.click('#toRobot')
   await page.waitForSelector('#replayBar:not(.docked)')
  }
  if(i===3)await page.setViewportSize({width:1366,height:900})
  await page.click('#leaveLab')
  await page.waitForSelector('#learning')
  if(i===3)await page.setViewportSize({width:390,height:850})
  if(i===5)await page.setViewportSize({width:768,height:850})
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
