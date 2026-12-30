const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:390,height:844}})
 const click=a=>p.locator('[data-do="'+a+'"]:visible').first().click()
 p.setDefaultTimeout(16000)
 p.on('pageerror',e=>console.log(e.message))
 await p.goto((process.argv[2]||'http://127.0.0.1:8792/')+'#field')
 await p.waitForSelector('#status:has-text("Offline ready")',{timeout:30000})
 await p.context().setOffline(true);await p.reload()
 await p.evaluate(()=>{
  let index=0
  navigator.mediaDevices.getUserMedia=async()=>{
   const img=new Image()
   img.src=index<2?'images/code-'+index+'.png':sample(samples[index])
   index++
   await img.decode()
   const c=document.createElement('canvas');c.width=img.width;c.height=img.height
   const draw=()=>c.getContext('2d').drawImage(img,0,0)
   draw();const s=c.captureStream(10);const timer=setInterval(()=>s.active?draw():clearInterval(timer),90);return s
  }
 })
 await click('startField')
 for(const batch of ['JDJS403','F31823','78452963','63284725','92836472']){
  await p.waitForFunction(()=>document.querySelector('video')?.videoWidth)
  await click('snap');await p.waitForSelector('#batch')
  assert.equal(await p.inputValue('#batch'),batch)
  await p.click('#entry [type=submit]');await click('fieldNext')
 }
 assert.deepEqual(await p.locator('#view .badge').allTextContents(),['Match','Match','Not listed','Not listed','Not listed'])
 const file=p.waitForEvent('download');await click('fieldExport')
 const csv=require('node:fs').readFileSync(await (await file).path(),'utf8')
 console.log(csv);assert.equal(csv.split('\n').length,6)
 await p.reload();await p.waitForSelector('[data-do=fieldExport]')
 console.log('PASS simulated five-pack camera run and report persistence')
 }finally{await b.close()}
})()
