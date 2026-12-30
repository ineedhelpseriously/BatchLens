const {chromium}=require('playwright'),assert=require('node:assert/strict'),qr=require('qrcode')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage({viewport:{width:390,height:844}})
 p.setDefaultTimeout(9000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const click=k=>p.locator('[data-do="'+k+'"]:visible').first().click()
 await p.goto(process.argv[2]||'http://127.0.0.1:8792/')
 await p.waitForSelector('#status:has-text("Offline ready")',{timeout:30000})
 assert.equal(await p.evaluate(()=>rows.length),131)
 assert.equal(await p.evaluate(async()=>{
  const pkg=await (await fetch('release.json')).json()
  pkg.payload=pkg.payload.replace('JDJS403','JDJS402')
  try{await verified(new Response(JSON.stringify(pkg)));return false}catch{return true}
 }),true)
 await p.context().setOffline(true);await p.reload()
 await click('scan')
 await p.setInputFiles('#gallery',{name:'pack.png',mimeType:'image/png',buffer:await qr.toBuffer('https://id.gs1.org/01/09506000134352/10/JDJS403?17=260331',{width:420})})
 await p.waitForSelector('#batch')
 assert.equal(await p.inputValue('#batch'),'JDJS403')
 assert.equal(await p.inputValue('#expiry'),'31/03/2026')
 await p.click('#entry [type=submit]')
 assert.match(await p.innerText('#view'),/GS1 QR/)
 await click('alerts')
 assert.ok(await p.locator('#view details').first().innerText())
 await click('settings')
 for(const [i,title] of [[1,'मुख्यपृष्ठ'],[2,'होम'],[0,'Home']]){
  await click('lang:'+i)
  assert.ok((await p.innerText('nav')).includes(title))
 }
 assert.equal(await p.evaluate(()=>frameAdvice(new Uint8ClampedArray(192*108*4),192)),'More light needed')
 assert.deepEqual(errors,[])
 console.log('PASS offline QR, signed snapshot, tamper rejection, locales, guidance, analytics')
 }finally{await b.close()}
})()
