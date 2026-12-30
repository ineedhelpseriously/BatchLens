const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']})
try{
const p=await browser.newPage({viewport:{width:1366,height:768}}),errors=[]
p.setDefaultTimeout(7000)
p.on('pageerror',e=>errors.push(String(e)))
const click=a=>p.click('[data-do="'+a+'"]'),body=()=>p.innerText('#view')
await p.goto(process.argv[2]||'http://127.0.0.1:8792/')
await p.waitForSelector('#status:has-text("Offline ready")',{timeout:30000})
await p.context().setOffline(true)
await p.reload()
await p.waitForSelector('#phone')
assert.equal(await p.locator('#phone').evaluate(x=>Math.round(x.getBoundingClientRect().width)),344)
await click('demo')
await p.waitForSelector('#times b',{timeout:30000})
console.log(await p.innerText('#times'))
assert.deepEqual(await p.locator('#times .badge').allTextContents(),['Match','Match','Not listed','Not listed','Not listed'])
await click('home')
await p.setViewportSize({width:390,height:844})
assert.equal(await p.locator('#phone').evaluate(x=>x.offsetWidth),390)
await click('scan')
await p.waitForFunction(()=>document.querySelector('video').videoWidth>0)
await p.setInputFiles('#gallery',require('path').join(__dirname,'docs/images/camera_blister_preview.jpg'))
await p.waitForSelector('#batch',{timeout:18000})
assert.equal(await p.inputValue('#expiry'),'03/2026')
assert.equal(await p.inputValue('#batch'),'JDJS403')
assert.match(await body(),/Expired/)
await click('home')
await p.evaluate(()=>{
 navigator.mediaDevices.getUserMedia=async()=>{
 const img=new Image();img.src='images/camera_blister_preview.jpg';await img.decode()
 const canvas=document.createElement('canvas');canvas.width=img.width;canvas.height=img.height
 const draw=()=>canvas.getContext('2d').drawImage(img,0,0)
 draw();const s=canvas.captureStream(5);const timer=setInterval(()=>s.active?draw():clearInterval(timer),200);return s
 }
})
await click('scan')
await p.waitForFunction(()=>document.querySelector('video').videoWidth>0)
await click('snap')
await p.waitForSelector('#batch',{timeout:18000})
assert.match(await body(),/3\/3 frames agree/)
console.log('Camera OCR',await p.inputValue('#batch'),await p.inputValue('#expiry'))
assert.equal(await p.inputValue('#expiry'),'03/2026')
assert.equal(await p.inputValue('#batch'),'JDJS403')
await click('home')
await click('scan')
await click('sample:0')
await p.waitForSelector('#batch')
assert.equal(await p.inputValue('#batch'),'JDJS403')
await p.click('button[type=submit]')
assert.match(await body(),/MATCH/)
await click('save')
await click('stage:0')
await p.fill('#notes0','Demo review')
await click('stage:0')
await click('home')
for(const [batch,expected] of [['JDJS4O3','Check character 6'],['99999999','NOT LISTED'],['JD','clearer reading']]){
 await click('manual');await p.fill('#batch',batch);await p.click('button[type=submit]')
 assert.ok((await body()).includes(expected));await click('home')
}
await click('settings');await click('clinic');await click('reset');await click('next');await click('ack:0')
assert.match(await body(),/1 open.*Received/s)
await p.reload()
await click('review');assert.match(await body(),/JDJS403/)
await click('alerts');await p.fill('#search','JDJS403');assert.equal(await p.locator('#items details').count(),1)
await click('home');await click('welcome');await click('tip');await click('tip');await click('tip')
assert.deepEqual(errors,[])
console.log('Dashboard, camera, OCR, manual results, review, recheck, offline reload and onboarding passed')
}finally{await browser.close()}
})()



