import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'

// Requires physics.server running locally. Only the first readiness calls are blocked.
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',args:['--enable-unsafe-swiftshader']})
try{
 const page=await browser.newPage()
 page.setDefaultTimeout(15000)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('crash',()=>errors.push('crash'))
 const offline=new URL('./Kinetica.html',import.meta.url).href
 const server='http://127.0.0.1:8765/'
 const health=server+'api/health'
 await page.route(health,route=>route.abort('connectionrefused'))
 await page.goto(offline)
 await page.click('#labToggle');await page.click('#labMenu [data-page=mujoco]')
 await page.waitForSelector('#retryLab')
 assert.equal(page.url(),offline+'#mujoco')
 await page.click('#cancelLab')
 await page.waitForSelector('.intro')
 await page.click('#labToggle');await page.click('#labMenu [data-page=mujoco]')
 await page.waitForSelector('#retryLab')
 await page.unroute(health)
 await page.click('#retryLab')
 await page.waitForURL(server+'#mujoco')
 await page.waitForSelector('#measures b')
 await page.click('#leaveLab')
 await page.waitForSelector('.intro')
 await page.click('#labToggle');await page.click('#labMenu [data-page=mujoco]')
 await page.waitForSelector('#measures b')
 await page.goto(offline+'#tappa-4')
 await page.check('[name=forecast][value=no]')
 await page.click('#experiment')
 await page.waitForURL(server+'#prova-4-no')
 await page.waitForSelector('#predictionResult button')
 assert.deepEqual(errors,[])
 console.log('OK · Home, server assente, riprova, replay e prova guidata')
}finally{await browser.close()}
