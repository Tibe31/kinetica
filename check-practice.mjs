import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {examples,initial,forward,update,denoise,chunksAt,windowAt} from './practice-models.js'

let w=initial()
const loss=net=>examples.reduce((s,r)=>s+forward(net,r).loss,0)/examples.length
const start=loss(w)
for(let j=0;j<3;j++)for(let k=0;k<3;k++){
 const a=structuredClone(w),b=structuredClone(w)
 a[j][k]+=1e-6
 b[j][k]-=1e-6
 assert.ok(Math.abs((loss(a)-loss(b))/2e-6-(w[j][k]-update(w,examples,1)[j][k]))<1e-7)
}
for(let n=0;n<100;n++)w=update(w,examples,.2)
assert.ok(loss(w)<start/20)
for(let e=0;e<2;e++)for(let t=0;t<7;t++){
 assert.equal(windowAt(e,t,4).length,Math.min(4,7-t))
 for(let size=1;size<=4;size++)assert.ok(chunksAt(e,t,size).every(c=>Number.isFinite(c.now)))
 for(let seed=1;seed<=20;seed++)assert.ok(denoise(e,t,seed).flat().every(Number.isFinite))
}
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage()
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(6000)
 await page.goto(new URL('./Kinetica.html',import.meta.url).href)
 const click=s=>page.click(s)
 await click('#labToggle');await click('[data-page=esercizi]')
 const show=i=>click('#workshops [data-practice="'+i+'"]')
 const fits=async()=>assert.ok(await page.evaluate(()=>document.querySelector('dialog').scrollWidth<=document.querySelector('dialog').clientWidth+1))
 for(const width of [1280,320]){
  await page.setViewportSize({width,height:800})
  await show(0)
  await click('[data-n="1"]')
  await click('[data-n="20"]')
  await click('#practice details:first-of-type summary')
  await page.selectOption('[name=weight]','2')
  assert.match(await page.innerText('#practice .math'),/Prima dell’ultimo/)
  assert.match(await page.innerText('#practice output'),/Passo 21/)
  await fits()
  await click('[data-n="0"]')
  assert.match(await page.innerText('#practice output'),/Passo 0/)
  await click('#close')
  await show(1)
  await page.fill('[name=frame]','5')
  assert.match(await page.innerText('#practice .draw'),/2 azioni/)
  await page.selectOption('[name=method]','1')
  await page.fill('[name=size]','2')
  assert.equal(await page.locator('.chunks b').count(),2)
  await page.selectOption('[name=method]','2')
  await page.fill('[name=step]','11')
  await click('.control button')
  assert.equal(await page.isDisabled('.control button'),true)
  await fits()
  await click('#close')
  await show(2)
  await click('[data-check]')
  assert.match(await page.innerText('#practice [role=status]'),/Scegli/)
  for(const [cause,a,b] of [[1,3,4],[0,0,1],[2,2,4]]){
   for(const i of [a,b])await click('fieldset input[value="'+i+'"]')
   await page.selectOption('[name=cause]',String((cause+1)%3))
   await click('[data-check]')
   assert.ok(await page.isHidden('[data-next]'))
   await page.selectOption('[name=cause]',String(cause))
   await click('[data-check]')
   assert.match(await page.innerText('#practice [role=status]'),/confermata/)
   await fits()
   await click('[data-next]')
  }
  await click('#close')
 }
 await click('nav [data-page=courses]')
 for(const [id,n] of [[10,1],[13,1],[7,1]]){
  await click('#cards [data-id="'+id+'"]')
  assert.equal(await page.locator('.practiceEntry').count(),n)
  await page.click('.lessonRail button[data-part="1"]')
  for(const s of await page.locator('.practiceEntry>summary').all())await s.click()
  await page.waitForSelector('.practiceEntry .practice output,.practiceEntry .practice fieldset')
  await click('#close')
 }
 assert.deepEqual(errors,[])
 console.log('Gradienti, sequenze, 3 diagnosi, integrazione moduli e desktop/mobile OK')
}finally{await browser.close()}
