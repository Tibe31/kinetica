import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage()
 page.setDefaultTimeout(9000)
 page.on('pageerror',console.error)
 await page.goto('http://127.0.0.1:8765/#studente')
 await page.waitForSelector('#story[open]')
 for(const [i,t] of ['14,01°','13,87°','13,93°'].entries()){
  await page.click('[data-trial="'+i+'"]')
  assert.equal(await page.innerText('#outcome tbody tr:nth-child(2) td:last-child'),t)
 }
 await page.click('#experiment')
 await page.waitForSelector('#trainZone details[open]')
 assert.ok(await page.locator('#trainZone details').first().evaluate(el=>el.open))
 await page.click('#explainFit')
 await page.setViewportSize({width:390,height:850})
 assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth))
 console.log('OK · confronto, laboratorio, mobile')
}finally{await browser.close()}
