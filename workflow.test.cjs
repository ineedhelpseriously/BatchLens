const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const p=await browser.newPage({viewport:{width:360,height:780}})
 p.setDefaultTimeout(5000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const click=a=>p.locator('[data-do="'+a+'"]:visible').first().click()
 const view=()=>p.innerText('#view')
 const check=async(batch,expiry='')=>{
  await click('home');await click('manual');await p.fill('#batch',batch);await p.fill('#expiry',expiry);await p.click('#entry [type=submit]')
 }
 await p.goto(process.argv[2]||'http://127.0.0.1:8792/')
 await p.waitForSelector('#status:has-text("Offline ready")',{timeout:30000})
 await p.context().setOffline(true)
 await p.reload()
 await check('JDJS403','31/02/2026')
 assert.match(await view(),/Invalid expiry/)
 await check('JDJS403')
 await click('save');await click('stage:0')
 await click('home');await click('review')
 assert.match(await view(),/JDJS403/,'Open reviews must include quarantined stock')
 await click('stage:0');assert.match(await p.innerText('#toast'),/notes first/)
 await p.fill('#notes0','Reviewed in demo')
 await click('stage:0')
 await click('settings');await click('clinic');await click('reset')
 await check('JDJS403');assert.match(await view(),/NOT LISTED/)
 await click('settings');await click('clinic');await click('next')
 await click('notifications')
 assert.match(await view(),/New ledger hit/)
 await click('queue:0');assert.match(await view(),/JDJS403/)
 await click('history');await click('log:0');assert.match(await view(),/MATCH/)
 await click('save');assert.match(await view(),/JDJS403/,'Reopened history should use current ledger')
 await check('987654321','01/2020');await click('save')
 await click('notifications');assert.match(await view(),/Expired/);assert.match(await view(),/987654321/)
 await click('siteAlert:0');assert.match(await view(),/987654321/)
 await click('settings');await click('clinic');await click('site:1');await click('notifications')
 assert.doesNotMatch(await view(),/987654321|JDJS403/)
 await click('settings');await click('clinic');await click('site:0')
 await click('home');await click('sync');await p.waitForSelector('#toast:has-text("unavailable")')
 await p.reload();await click('notifications');assert.match(await view(),/987654321/)
 const counts=await p.evaluate(()=>{
  const now=new Date(2027,0,1)
  const before=stock().length
  stock().push(...['31/01/2027','01/02/2027'].map(expiry=>({expiry,batch:'TEST',v:2})))
  const due=reminders(now).filter(x=>x.i>=before).length
  stock().splice(before)
  return due
 })
 assert.equal(counts,1)
 await click('history')
 const download=p.waitForEvent('download')
 await click('csv')
 const file=await download
 assert.match(require('fs').readFileSync(await file.path(),'utf8'),/987654321/)
 assert.deepEqual(errors,[])
 console.log('PASS invalid expiry, quarantine routing, history recheck, clinic isolation, notifications and offline recovery')
 }finally{await browser.close()}
})()

