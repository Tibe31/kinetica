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
  await page.click('nav [data-page="home"]')
  await page.waitForSelector('#chapterPreview button')
  assert.equal(await page.locator('nav button').count(),4)
  assert.equal(await page.locator('#chapterPreview button:visible').count(),6)
  assert.equal(await page.locator('.homeChoices button:visible').count(),2)
  assert.ok(await page.isHidden('#workshops'))
  for(const opener of ['#labToggle','#explore']){
   await page.click(opener)
   await page.waitForSelector('#labMenu:popover-open')
   assert.equal(await page.locator('#labMenu button:visible').count(),4)
   await page.waitForFunction(()=>{const box=document.querySelector('#labMenu').getBoundingClientRect();return box.left>=0&&box.right<=innerWidth&&box.top>=0&&box.bottom<=innerHeight})
   await page.keyboard.press('Escape')
   await page.waitForSelector('#labMenu',{state:'hidden'})
  }
  await page.click('.introLink')
  await page.waitForSelector('#overview')
  assert.equal(await page.locator('.r1Part').count(),7)
  const map=page.locator('.ddsIntro')
  for(const [i,name] of ['processo 2','PC esterno','Jetson'].entries()){
   await map.locator('button').nth(i).click()
   assert.ok((await map.locator('.ddsDiagram').textContent()).includes(name))
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
  }
  assert.ok(await page.isVisible('.r1PD .pdEquation'))
  assert.match(await page.innerText('.r1PD dl'),/\+2 − 1 = \+1 N·m/)
  for(const selector of ['.ctlParams']){
   const summary=page.locator(selector+' > summary')
   await summary.click()
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
   await summary.click()
  }
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width)
  if(width===1366){
   const elbow=page.locator('.elbowDemo')
   const marks=elbow.locator('.elMarks button')
   const fields=elbow.locator('.elValues b')
   for(const i of [0,1]){
    await elbow.locator('.elCases button').nth(i).click()
    assert.equal(await fields.last().innerText(),i?'1,000 N·m':'31,416 N·m')
    await marks.nth(1).click()
    assert.equal(await fields.last().innerText(),'0,000 N·m')
    assert.notEqual(await fields.nth(1).innerText(),'0,000 rad/s')
    await marks.nth(2).click()
    assert.match(await fields.last().innerText(),/^-/)
    assert.equal(await fields.first().innerText(),'0 rad/s')
    await marks.last().click()
    await elbow.locator('.elControls button').click()
    await page.waitForFunction(()=>+document.querySelector('.elControls input').value<500)
    await elbow.locator('.elControls button').click()
   }
   await page.click('[data-scroll="3"]')
   await page.click('#r1Play')
   await page.waitForSelector('[data-knee="1"][aria-pressed="true"]',{timeout:12000})
   await page.click('#r1Play')
   for(const step of await page.locator('[data-knee]').all()){
    await step.click()
    const value=await step.locator('b').textContent()
    assert.ok((await page.innerText('.r1Step:visible')).replaceAll('\u2212','-').includes(value),value)
   }
   const ticks=await page.locator('.ctlDemo tbody button').all()
   assert.equal(ticks.length,9)
   for(const [i,tick] of ticks.entries()){
    await tick.click()
    assert.match(await page.innerText('.ctlDemo .ctlNet'),i%4?/in attesa/:/eseguita/)
    const readings=await page.locator('.r1Readout dd').allTextContents()
    assert.equal(readings[0],['0,24208 rad','0,23206 rad','0,21903 rad'][Math.floor(i/4)])
    assert.equal(readings[3],['−15,18','−14,85','−14,64','−14,50','−15,38','−14,94','−14,63','−14,42','−15,56'][i]+' N·m')
   }
   for(const link of await page.locator('.r1Links button').all()){
    await link.click()
    const code=(await link.textContent()).split(' ')[0]
    assert.match(code,/^[1-6]\.\d+$/)
    assert.ok((await page.textContent('#label')).startsWith('MODULO '+code+' ·'))
    await page.click('#close')
    assert.ok(await page.isVisible('#overview'))
   }
   await page.click('.r1Top')
   await page.click('#search')
   await page.fill('article input','guida introduttiva')
   await page.click('#results [data-page="introduzione"]')
   await page.waitForSelector('dialog',{state:'hidden'})
  }
  for(const [section,target] of [['home','#hero'],['guide','#learning'],['courses','#courses']]){
   if(section==='guide'){await page.click('#labToggle');await page.click('#start')}
   else await page.click('nav [data-page="'+section+'"]')
   await page.waitForSelector(target)
   await page.waitForSelector('nav [data-page="'+(section==='guide'?'labs':section)+'"][aria-current="page"]')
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
