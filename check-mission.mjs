import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {sequence,lessons,moduleCode,chapters} from './mission.js'
import {readFileSync} from 'node:fs'
const data=JSON.parse(readFileSync('diagnosis.json','utf8'))
assert.equal(lessons.length,25)
assert.equal(new Set(sequence).size,25)
for(const [i,run] of data.runs.entries())assert.equal(run.findIndex(r=>r[1]===run[0][0]),i)
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage()
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(7500)
 const go=async path=>p.goto(new URL('./Kinetica.html#'+path,import.meta.url).href)
 await go('courses')
 assert.equal(await p.locator('#chapterIndex option').count(),7)
 for(const [i,[name,group]] of chapters.entries()){
  await p.selectOption('#chapterIndex',String(i+1))
  await p.waitForSelector('#chapterIndex[data-current="'+(i+1)+'"]')
  assert.equal(await p.innerText('.chapterTitle h3'),name)
  const labels=await p.locator('#cards button small').allTextContents()
  assert.deepEqual(labels.map(t=>t.split(' ')[1]),group.map((_,j)=>(i+1)+'.'+(j+1)))
 }
 await p.selectOption('#chapterIndex','all')
 await p.waitForSelector('#chapterIndex[data-current=all]')
 await p.click('#search')
 await p.fill('article input','2.2')
 assert.match(await p.innerText('#results'),/2\.2.*Comunicazione/)
 await p.click('#close')
 await p.evaluate(()=>{localStorage.done='[8,4]';localStorage.saved='[3]'})
 await p.reload()
 await p.click('#cards [data-id="3"]')
 await p.click('.lessonRail [data-part="2"]')
 await p.reload()
 await p.waitForSelector('dialog[data-part="2"]')
 assert.match(await p.innerText('#outline'),/DDS/)
 assert.match(await p.innerText('#save'),/Salvato/)
 await p.click('#openAtlas')
 assert.match(await p.innerText('.nodeNote'),/LowCmd/)
 await p.click('#close')
 await p.waitForURL(/#courses$/)
 await p.click('nav [data-page="home"]')
 assert.match(await p.innerText('#entry'),/Riprendi 2\.2/ )
 await p.click('#entry')
 await p.waitForSelector('dialog[data-part="2"]')
 await p.goBack()
 await p.waitForSelector('#hero')
 assert.equal(await p.innerText('#progress span'),'8%')
 for(const [j,n] of sequence.entries()){
  await go('modulo-'+n)
  await p.waitForSelector('dialog[open]')
  assert.equal(await p.innerText('article h2'),lessons[n][0])
  assert.ok((await p.textContent('#label')).startsWith('MODULO '+moduleCode(n)+' ·'))
  for(let k=0;k<4;k++){
   await p.click('.lessonRail [data-part="'+k+'"]')
   assert.equal(await p.locator('.brief:visible').count(),k===3?0:1)
  }
  if(j<24)assert.ok((await p.innerText('#next button')).startsWith('Modulo '+moduleCode(sequence[j+1])+' ·'))
 }
 await p.setViewportSize({width:320,height:820})
 for(const [i,[value,choice]] of [[30,1],[16,2],[.25,0],[2,2],[980,1],[0,0]].entries()){
  await go('sfida-'+(i+1))
  await p.fill('.trial input[type=range]',String(value))
  await p.check('.trial [value="'+choice+'"][type=radio]')
  await p.click('.trial button.primary')
  assert.match(await p.innerText('.verdict'),/superata/)
  assert.ok(await p.locator('dialog').evaluate(d=>d.scrollWidth<=d.clientWidth+1))
 }
 await p.click('.verdict a')
 let lag=0
 for(let i=1;i<=3;i++){
  await p.fill('.trial input[type=range]',String(i))
  const v=await p.locator('.diagnostic span').nth(4).textContent()
  if(v===String(data.runs[0][0][0]).replace('.',','))lag=i*20
 }
 await p.fill('.trial input[type=number]',String(lag))
 await p.selectOption('.trial select:first-of-type','target')
 await p.locator('.trial select').nth(1).selectOption('queue')
 await p.click('.trial button.primary')
 assert.match(await p.innerText('.verdict'),/superata/)
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.kineticaTrials).length),7)
 assert.deepEqual(errors,[])
 console.log('25 moduli, ripresa, mappa, sei prove e diagnosi OK')
}finally{await browser.close()}
