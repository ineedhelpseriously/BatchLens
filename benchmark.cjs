// node benchmark.cjs manifest.json (local images only)
const fs=require('node:fs'),{chromium}=require('playwright')
;(async()=>{
const cases=JSON.parse(fs.readFileSync(process.argv[2],'utf8'))
const browser=await chromium.launch({channel:'chrome'})
try{
 const p=await browser.newPage()
 await p.goto('http://127.0.0.1:8792/')
 await p.waitForSelector('#status:has-text("Offline ready")')
 await p.context().setOffline(true)
 const results=[]
 for(const {file,listed,batch,kind} of cases){
  if(typeof listed!='boolean'||!file||!batch)throw Error('Each case requires file, listed and batch')
  const src='data:image/'+(/png$/i.test(file)?'png':'jpeg')+';base64,'+fs.readFileSync(file,'base64')
  const row=await p.evaluate(async src=>{
    const x=await recognize(src),v=t(match(x)[0]),ms=elapsed
    return {v,ms,readExpiry:x.expiry,code:x.batch,possible:match(x)[1].map(r=>norm(r.batch))}
  },src)
  results.push({...row,file,kind,batch,listed,correct:row.possible.includes(batch.toUpperCase().replace(/[^A-Z0-9]/g,''))})
 }
 if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(results,null,1))
 let pos=results.filter(x=>x.listed),neg=results.filter(x=>!x.listed)
 if(!pos.length||!neg.length)throw Error('Need both classes')
 for(let near of [false,true]){
  const flag=x=>x.v=='MATCH'||(near&&x.v=='NEAR MATCH')
  const rate=neg.filter(flag).length/neg.length
  console.log({near,positives:pos.length,negatives:neg.length,falseAlarmRate:rate,withinOnePercent:rate<=.01,recall:pos.filter(x=>flag(x)&&x.correct).length/pos.length,unresolved:results.filter(x=>x.v=='CHECK AGAIN').length})
 }
}finally{await browser.close()}
})()
