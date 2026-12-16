import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {advancedModels as models,route} from './advanced-models.js'

const odom=models[16].compute
for(const frame of odom([0,0,0,10]))assert.ok(Math.abs(frame.ghost)<1e-10)
assert.ok(Math.abs(odom([0,18,0,10])[100].ghost-.36)<1e-10)
assert.ok(Math.abs(odom([2,18,0,10])[100].ghost)<.1)
for(let side=0;side<3;side++){
 const path=route(side)
 assert.equal(path.length,7)
 assert.ok(!path.some(([x,y])=>x===2&&(y===0||y===[0,1,-1][side])))
}
assert.ok(models[21].compute([6,3])[100].values.includes('Presa virtuale'))
assert.ok(models[21].compute([30,12])[100].values.includes('Mancata presa'))
assert.ok(Math.abs(models[22].compute([3,1])[100].plot[1]-1.1)<1e-5)
for(const m of Object.values(models)){
 const choices=m.controls.map(c=>Array.isArray(c[1])?c[1].map((_,i)=>i):c.slice(1,4))
 for(const v of choices.reduce((vs,cs)=>vs.flatMap(a=>cs.map(c=>[...a,c])),[[]])){
  const result=m.compute(v)
  assert.equal(result.length,101)
  for(const frame of result)assert.ok([...frame.plot,...Object.values(frame.angles)].every(Number.isFinite))
 }
}
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage({viewport:{width:1440,height:940}})
 page.setDefaultTimeout(8000)
 const errors=[]
 page.on('pageerror',err=>{errors.push(err.message);console.error(err.message)})
 await page.goto(new URL('./Kinetica.html#courses',import.meta.url).href)
 await page.selectOption('#chapterIndex','3')
 await page.waitForSelector('#cards [data-id="16"]')
 await page.waitForFunction(()=>document.querySelectorAll('#cards button').length===4)
 assert.equal(await page.locator('#cards button:visible').count(),4)
 await page.selectOption('#chapterIndex','all')
 for(let n=16;n<=23;n++){
  await page.click('#cards [data-id="'+n+'"]')
  await page.click('.labJump')
  await page.waitForSelector('.labStage canvas')
  await page.fill('.labSeek','100')
  if(n===16){
   await page.locator('.labSettings input').nth(1).fill('0')
   assert.match(await page.innerText('.labNumbers'),/36,0 cm/)
   await page.click('.difference')
   assert.match(await page.innerText('.errorBand b'),/36,00 cm/)
   await page.click('.difference')
   await page.locator('.labBoard').screenshot({path:'.local/estimate.png'})
   await page.selectOption('.labSettings select',{index:2})
   assert.match(await page.innerText('.labNote'),/innovazione/)
  }
  if([17,19,20,21].includes(n))await page.locator('.labStage').screenshot({path:'.local/lab'+n+'.png'})
  if(n===17){
   const b=await page.locator('.labStage canvas').boundingBox()
   await page.mouse.move(b.x+b.width*.425,b.y+b.height*.57)
   await page.mouse.down()
   await page.mouse.move(b.x+b.width*.30,b.y+b.height*.56,{steps:5})
   await page.mouse.up()
   assert.notEqual(await page.locator('.labSettings input').first().inputValue(),'5')
  }
  if(n===22){
   const stage=page.locator('.labSettings select').first()
   await page.click('[data-frame="50"]')
   await stage.selectOption({index:3})
   assert.match(await page.innerText('.labNote'),/1,10 → 1,14/)
   assert.match(await page.innerText('.labNumbers'),/80 aggiornamenti/)
   await page.click('[data-frame="0"]')
   for(const [index,match] of [/Riduci 36,7/,/Fermo 36,0/,/Aumenta 47,3/].entries()){
    await stage.selectOption({index})
    assert.match(await page.innerText('.labNote'),match)
   }
  }
  if(n===23){
   await page.fill('.labSeek','50')
   await page.selectOption('.labSettings select',{index:1})
   assert.match(await page.innerText('.labNumbers'),/60 ms/)
  }
  if(n<=19){
   const tabs=page.locator('.labOptions button')
   for(let j=1;j<await tabs.count();j++){
    await tabs.nth(j).click()
    await page.waitForSelector('.labStage canvas')
    const select=page.locator('.labSettings select')
    const values=()=>page.innerText('.labNumbers')
    const chart=()=>page.innerText('.labKey')
    if(n===16){
     assert.match(await values(),/30,31°/)
     await select.selectOption({index:2})
     assert.match(await values(),/15,20°/)
    }
    if(n===17){
     assert.match(await chart(),/0,47/)
     await select.selectOption({index:2})
     assert.match(await chart(),/0,54/)
    }
    if(n===18){
     assert.match(await chart(),/0,3500/)
     await select.selectOption({index:2})
     assert.match(await chart(),/0,7911/)
    }
    if(n===19&&j===1){
     assert.match(await chart(),/-3,06/)
     await select.selectOption({index:1})
     assert.match(await chart(),/kg·m²/)
    }
    if(n===19&&j===2){
     assert.match(await values(),/88,483 mm/)
     await select.selectOption({index:1})
     assert.match(await values(),/0,007 mm/)
    }
    await page.setViewportSize({width:320,height:820})
    await page.locator('.labDetail > summary').first().click()
    assert.ok(await page.locator('dialog').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
    await page.setViewportSize({width:1440,height:940})
   }
   await tabs.first().click()
   await page.waitForSelector('.labStage canvas')
  }
  await page.click('.labReset')
  await page.click('.labPlay')
  await page.waitForFunction(()=>+document.querySelector('.labSeek').value>=2)
  await page.click('.labPlay')
  await page.click('.lessonRail button[data-part="2"]'); await page.click('#codeTopic > summary')
  await page.click('#execute')
  assert.ok((await page.innerText('#result')).length>0)
  await page.setViewportSize({width:320,height:820})
  assert.ok(await page.locator('dialog').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
  await page.setViewportSize({width:1440,height:940})
  await page.click('#close')
  console.log(n,'OK')
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
