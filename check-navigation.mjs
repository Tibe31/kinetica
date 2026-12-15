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
 for(const width of [320,390,768,1024,1366]){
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
  await page.goBack()
  await page.waitForSelector('#learning')
  assert.ok(await page.isHidden('#courses'))
 }
 assert.deepEqual(errors,[])
 console.log('Offline navigation OK')
}finally{await browser.close()}
