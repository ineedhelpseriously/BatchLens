let worker,busy=false
const samples=['JDJS403','F31823','78452963','63284725','92836472']
function sample(batch){
 let c=document.createElement('canvas');c.width=900;c.height=260
 let g=c.getContext('2d');g.fillStyle='#fafafa';g.fillRect(0,0,900,260);g.fillStyle='black';g.font='bold 76px Arial'
 g.fillText('BATCH '+batch,45,105);g.fillText('EXP '+(data.find(r=>r.batch==batch)?.expiry||'08/2028'),45,210)
 return c.toDataURL()
}

let stream,elapsed=0,requestId=0
function camera(){
 return head('Scan medicine')+`<div class="capture"><video id="video" playsinline muted autoplay></video><div class="frame" id="guide">Opening camera…</div></div>
 <b>${t(12)}</b><small>Use even light. Keep the BATCH and EXP lines in focus.</small>
 <input type="file" id="gallery" accept="image/*" hidden><div class="row">${btn('gallery','Gallery','image')}${btn('snap','Capture','camera','primary')}${btn('torch','','flashlight','round')}</div>${btn('open','Restart camera','refresh-cw')}${btn('manual','Enter batch manually','keyboard','outline')}${btn('sample:0','Try a sample label','scan-text')}`
}
function stopCamera(){requestId++;stream?.getTracks().forEach(t=>t.stop());stream=null}
async function openCamera(){
 stopCamera();const id=requestId
 try{
 let s=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1920}}})
 if(id!==requestId){s.getTracks().forEach(t=>t.stop());return}
 stream=s;$('video').srcObject=s;$('guide').textContent=''
 }catch{if(id===requestId)$('guide').textContent='Camera unavailable. Allow camera access or choose a photo.'}
}
async function torch(){
 const track=stream?.getVideoTracks()[0]
 try{if(!track?.getCapabilities().torch)throw Error()
 await track.applyConstraints({advanced:[{torch:!track.getSettings().torch}]})}catch{show('Flashlight unavailable on this device')}
}
function snap(){
 const v=$('video');if(!v.videoWidth)return show('Choose a photo or allow camera access')
 const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight;c.getContext('2d').drawImage(v,0,0)
 capture(c.toDataURL('image/jpeg',.96))
}
async function recognize(src){
 const start=performance.now(),url=new URL('vendor/',location.href).href
 worker??=await Tesseract.createWorker('eng',1,{workerPath:url+'worker.min.js',corePath:url+'tesseract-core-lstm.wasm.js',langPath:url.slice(0,-1),workerBlobURL:false})
 await worker.setParameters({tessedit_pageseg_mode:'6'})
 const {data:{text}}=await worker.recognize(src)
 const batch=text.toUpperCase().match(/(?:BATCH|LOT|B\.?\s*NO)(?:\s*NO)?[.:#\s-]*([A-Z0-9./-]+)/)?.[1]||''
 const expiry=text.match(/EXP(?:IRY)?[.:\s-]*(\d{1,2}[/-]\d{2,4})/i)?.[1]||''
 elapsed=Math.round(performance.now()-start)
 return {batch,expiry,product:'',maker:''}
}
async function capture(src){
 busy=true;stopCamera();photo=src;$('guide').textContent='Reading label…'
 try{draft=await recognize(src);go(match(draft)[0]===3?'unreadable':'confirm')}
 catch{draft={};worker=null;go('unreadable');show('Could not read image')}
 finally{busy=false}
}
function demo(){
 return head('Five sample scans')+card(`<p>Five synthetic labels · live local OCR. Demo checks appear in your history.</p><img id="example" class="photo" alt="Sample batch label" src="${sample(samples[0])}"><div id="times" class="stack"></div>${btn('run','Run again','refresh-cw','outline')}${btn('history','View scan history','history')}`)
}
async function runFive(){
 busy=true;$('times').innerHTML='';let times=[]
 try{
 for(const batch of samples){
 const src=sample(batch);$('example').src=src
 const x=record(await recognize(src),'Demo OCR',elapsed)
 times.push(elapsed)
 $('times').innerHTML+=`<div class="row"><code>${esc(x.batch)}</code>${badge(x.v)}<small>${elapsed} ms</small></div>`
 }
 $('times').innerHTML+=`<b>Median ${times.sort((a,b)=>a-b)[2]} ms</b>`
 }catch{show('OCR failed. Reload and try again.');worker=null}
 finally{busy=false}
}
window.addEventListener('pagehide',stopCamera)
