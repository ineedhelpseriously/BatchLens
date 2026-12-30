const fs=require('node:fs'),QR=require('qrcode')
const records=require('./docs/alerts.json')
const examples=[
 ['JDJS403','03/2026','H2 fields'],
 ['F31823','09/2026','GS1'],
 ['78452963','08/2028','Text'],
 ['63284725','08/2028','Text'],
 ['92836472','08/2028','Text'],
 ['JDJS4O3','03/2026','Check character 6']
]
;(async()=>{
 const html=[]
 for(const [i,[batch,exp,type]] of examples.entries()){
  const fields={'Unique Product Identification Code':'SYNTHETIC-01','Generic Name':'Ivermectin','Brand Name':'DEMO','Manufacturer':'J. Duncan Health Care','Batch No':batch,'Date of Manufacturing':'04/2024','Date of Expiry':exp,'Manufacturing Licence Number':'DEMO-ONLY'}
  const text=i===0?JSON.stringify(fields):'(01)09506000134352(17)260930(10)'+batch
  const qr=i<2?await QR.toDataURL(text,{width:600,margin:4,errorCorrectionLevel:'M'}):''
  if(qr)fs.writeFileSync('docs/images/code-'+i+'.png',Buffer.from(qr.split(',')[1],'base64'))
  html.push('<article><header>SYNTHETIC · '+(i+1)+' / 6 · '+type+'</header>'+(qr?'<img alt="Sample QR" src="'+qr+'">':'')+'<code>BATCH '+batch+'<br>EXP '+exp+'</code></article>')
 }
 const top='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>BatchLens · Synthetic scan cards</title><style>body{color:#103b40;max-width:960px;margin:auto;font:18px/1.5 system-ui;padding:16px}main{display:grid;grid-template-columns:1fr 1fr;gap:18px}article{border:2px solid #176858;border-radius:16px;overflow:hidden;display:grid;align-content:space-between;text-align:center;break-inside:avoid}img{width:65%;margin:auto}header{background:#006b63;color:white;padding:10px;letter-spacing:.8px}code{color:black;background:white;text-align:left;display:block;font:bold clamp(20px,3vw,36px)/1.5 monospace;margin:24px auto}a{color:#006b63}@media(max-width:650px){main{grid-template-columns:1fr}}@media print{body{font-size:12px}img{width:180px}code{font-size:23px;margin:16px}main{grid-template-columns:1fr 1fr}header{color:black}}</style><h1>BatchLens · Scan cards</h1><p>Open <a href="./">BatchLens</a> on another device. Wait for Offline ready, disconnect, then scan one card at a time. Fill the camera frame with the code or both printed lines. Verify the reading before confirming.</p>'
 fs.writeFileSync('docs/cards.html',top+'<main>'+html.join('')+'</main><p>Synthetic labels only. Cards 1–2 carry listed codes, 3–5 are unlisted and 6 simulates an O/0 error. Use the full demo ledger.</p></html>')
})()
