const {chromium}=require('playwright'),assert=require('node:assert/strict')
;(async()=>{
 const b=await chromium.launch({channel:'chrome'})
 try{
 const p=await b.newPage()
 await p.goto(process.argv[2]||'http://127.0.0.1:8792/')
 await p.waitForSelector('#status:has-text("Offline ready")',{timeout:30000})
 await p.context().setOffline(true)
 const result=await p.evaluate(async()=>{
  const img=new Image();img.src=sample('JDJS403');await img.decode()
  const c=document.createElement('canvas');c.width=1200;c.height=720
  const g=c.getContext('2d')
  g.fillStyle='#182238';g.fillRect(0,0,c.width,c.height)
  for(let y=0;y<img.height;y++)g.drawImage(img,0,y,img.width,1,120+y*.32,185+y,930-y*.5,1)
  const perspective=await recognize(c.toDataURL())
  const rotated=await recognize(rotateLabel(img,1).toDataURL())
  const a={batch:'JDJS403',expiry:'03/2026'},b={batch:'AB32009',expiry:'01/2027'}
  return {perspective,rotated,agree:consensus([a,b,a]),fail:consensus([a,b,{batch:''}])}
 })
 console.log(result)
 assert.equal(result.perspective.method,'Rectified OCR')
 assert.equal(result.perspective.batch,'JDJS403')
 assert.equal(result.rotated.batch,'JDJS403')
 assert.equal(result.agree.batch,'JDJS403')
 assert.equal(result.fail.batch,'')
 }finally{await b.close()}
})()
