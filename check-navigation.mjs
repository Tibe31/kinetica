import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage()
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('request',req=>{if(req.url().startsWith('http'))errors.push(req.url())})
 await page.goto(new URL('./Kinetica.html',import.meta.url).href)
 await page.waitForSelector('#pose option',{state:'attached'})
 for(const width of [320,390,768,1024,1366,1865]){
  await page.setViewportSize({width,height:850})
  for(const [section,target] of [['home','#hero'],['guide','#learning'],['courses','#courses']]){
   await page.click('nav [data-page="'+section+'"]')
   await page.waitForSelector(target)
   await page.waitForSelector('nav [data-page="'+section+'"][aria-current="page"]')
   const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth)
   assert.ok(overflow<=0,section+' at '+width+'px overflows by '+overflow)
   if(section==='guide'){
    assert.equal(await page.isVisible('#stepSelect'),width<=850)
    if(width===1366)await page.screenshot({path:'.local/path-desktop.png'})
   }
  }
  await page.click('#cards [data-id="3"]')
  const layout=await page.locator('dialog').evaluate(el=>[el.offsetWidth,el.scrollWidth-el.clientWidth])
  assert.equal(layout[0],width)
  assert.equal(layout[1],0)
  assert.equal(await page.isVisible('#outline'),width>900)
  if(width>900)await page.locator('#outline button').nth(2).click()
  else await page.selectOption('#sectionPicker','2')
  const heading=await page.locator('#lessonTopics > h3').nth(1).boundingBox()
  const bar=await page.locator('dialog .bar').boundingBox()
  assert.ok(heading.y>=bar.height-1&&heading.y<bar.height+75,'indice '+width+' '+heading.y+' / '+bar.height)
  await page.click('#close')
  await page.click('#search')
  assert.ok(await page.isHidden('#outline'))
  assert.ok(await page.isHidden('#sectionPicker'))
  await page.click('#close')
  await page.goBack()
  await page.waitForSelector('#learning')
  assert.ok(await page.isHidden('#courses'))
 }
 assert.deepEqual(errors,[])
 console.log('Offline navigation OK')
}finally{await browser.close()}
