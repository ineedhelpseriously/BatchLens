// Deterministic synthetic pack benchmark. No camera photographs or patient data.
const fs=require('node:fs'),{chromium}=require('playwright')
const ledger=require('./docs/alerts.json')
const design=['clean','glare','blur','dot-matrix']
const norm=s=>s.toUpperCase().replace(/[^A-Z0-9]/g,'')
const root='synthetic'
fs.mkdirSync(root,{recursive:true})
const listed=ledger.filter(x=>!x.source.startsWith('May')&&x.source.includes('2024')&&/^\d{2}\/\d{4}$/.test(x.expiry)&&x.batch.length<=10)
const cases=[]
for(let j=0;j<4;j++){
 for(let n=0;n<35;n++){
  const row=listed[(n*7+j*13)%listed.length]
  const positive=n<10,hard=n===10
  const batch=positive?row.batch:hard?row.batch.slice(0,-1)+(row.batch.endsWith('9')?'8':'9'):'Q'+String(830215+(j*35+n)*127)
  if(ledger.some(r=>norm(r.batch)===norm(batch))!==positive)throw Error(batch)
  cases.push({file:root+'/'+design[j]+'-'+n+'.png',kind:design[j],batch,listed:positive,hard,expiry:positive?row.expiry:'08/2029'})
 }
}
function draw({batch,expiry,kind}){
 const canvas=document.createElement('canvas');canvas.width=780;canvas.height=275
 const g=canvas.getContext('2d'),grad=g.createLinearGradient(0,0,760,240)
 grad.addColorStop(0,'#d5dedf');grad.addColorStop(.55,'#fcfcf6');grad.addColorStop(1,'#bfcecf')
 g.fillStyle=grad;g.fillRect(0,0,780,275)
 g.fillStyle='#00665e';g.fillRect(0,0,780,48);g.fillStyle='white';g.font='bold 23px Arial'
 g.fillText('SYNTHETIC   /   DEMO TABLETS',32,32)
 g.fillStyle='#121c30';g.font='bold 53px Courier New'
 if(kind==='blur')g.filter='blur(2.5px)'
 g.fillText('BATCH '+batch,36,137);g.fillText('EXP   '+expiry,36,222)
 g.filter='none'
 if(kind==='glare'){
  const x=320+batch.charCodeAt(1)%11*22
  const shine=g.createLinearGradient(x-70,90,x+90,145)
  shine.addColorStop(0,'#ffffff00');shine.addColorStop(.5,'#fffffff5');shine.addColorStop(1,'#ffffff00')
  g.fillStyle=shine;g.fillRect(0,48,780,227)
 }
 if(kind==='dot-matrix'){
  const im=g.getImageData(0,0,780,275)
  for(let y=50;y<275;y++)for(let x=0;x<780;x++){
   const k=(y*780+x)*4
   if(im.data[k]<110&&((x%4-1.5)**2+(y%4-1.5)**2>3))im.data.fill(232,k,k+3)
  }
  g.putImageData(im,0,0)
 }
 return canvas.toDataURL()
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome'})
 try{
 const p=await browser.newPage()
 await p.goto(process.argv[2]||'http://127.0.0.1:8792/')
 await p.waitForSelector('#status:has-text("Offline ready")',{timeout:30000})
 await p.context().setOffline(true);await p.reload()
 await p.waitForSelector('#status:has-text("Offline ready")')
 const results=[]
 for(const item of cases){
  const src=await p.evaluate(draw,item)
  fs.writeFileSync(item.file,Buffer.from(src.split(',')[1],'base64'))
  const output=await p.evaluate(async src=>{
   const x=await recognize(src),[v,h]=match(x)
   return {read:x.batch,readExpiry:x.expiry,verdict:t(v),candidates:h.map(r=>r.batch),ms:elapsed}
  },src)
  results.push({...item,...output})
  if(results.length%35===0)console.log(item.kind,results.length)
 }
 fs.writeFileSync(root+'/manifest.json',JSON.stringify(cases,null,1))
 fs.writeFileSync(root+'/results.json',JSON.stringify(results,null,1))
 for(const kind of [...design,'all']){
  const group=results.filter(r=>kind==='all'||r.kind===kind)
  const success=r=>r.candidates.some(c=>norm(c)===norm(r.batch))
  const times=group.map(r=>r.ms).sort((a,b)=>a-b)
  console.log(kind,'unresolved',group.filter(r=>r.verdict==='CHECK AGAIN').length,'median ms',(times[Math.floor((times.length-1)/2)]+times[Math.floor(times.length/2)])/2)
  for(const near of [false,true]){
   const flag=r=>r.verdict==='MATCH'||(near&&r.verdict==='NEAR MATCH')
   console.log(near?'inclusive':'exact','TP',group.filter(r=>r.listed&&flag(r)&&success(r)).length,'FP',group.filter(r=>!r.listed&&flag(r)).length)
  }
 }
 }finally{await browser.close()}
})()
