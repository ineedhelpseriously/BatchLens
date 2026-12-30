let worker,busy=false
const samples=['JDJS403','F31823','78452963','63284725','92836472']
function sample(batch){
 let c=document.createElement('canvas');c.width=900;c.height=260
 let g=c.getContext('2d');g.fillStyle='#fafafa';g.fillRect(0,0,900,260);g.fillStyle='black';g.font='bold 76px Arial'
 g.fillText('BATCH '+batch,45,105);g.fillText('EXP '+(data.find(r=>r.batch==batch)?.expiry||'08/2028'),45,210)
 return c.toDataURL()
}

let monitor
let stream,elapsed=0,requestId=0
function camera(){
 if(run)return head('Scan medicine')+`<div class="capture"><video id="video" playsinline muted autoplay></video><div class="frame" id="guide">Opening camera…</div></div><p>Frame the batch and expiry. Hold steady for three frames.</p>${btn('snap','Capture','camera','primary')}${btn('open','Restart camera','refresh-cw')}`
 return head('Scan medicine')+`<div class="capture"><video id="video" playsinline muted autoplay></video><div class="frame" id="guide">Opening camera…</div></div>
 <b>${t(12)}</b><small>Use even light. Frame BATCH and EXP or a GS1 QR code.</small>
 <input type="file" id="gallery" accept="image/*" hidden><div class="row">${btn('gallery','Gallery','image')}${btn('snap','Capture','camera','primary')}${btn('torch','','flashlight','round')}</div>${btn('open','Restart camera','refresh-cw')}${btn('manual','Enter batch manually','keyboard','outline')}${btn('strip','Scan demo blister photo','image','outline')}<small>Illustrative pack only. Confirm every character against the image.</small>${btn('code:0','Try H2 QR','qr-code')}${btn('code:1','Try GS1 QR','qr-code')}${btn('sample:0','Try a sample label','scan-text')}`
}
function stopCamera(){clearInterval(monitor);requestId++;stream?.getTracks().forEach(t=>t.stop());stream=null}
async function openCamera(){
 stopCamera();const id=requestId
 try{
 let s=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1920}}})
 if(id!==requestId){s.getTracks().forEach(t=>t.stop());return}
 stream=s;$('video').srcObject=s;$('guide').textContent='';monitor=setInterval(checkFrame,600)
 }catch{if(id===requestId)$('guide').textContent='Camera unavailable. Allow camera access or choose a photo.'}
}
async function torch(){
 const track=stream?.getVideoTracks()[0]
 try{if(!track?.getCapabilities().torch)throw Error()
 await track.applyConstraints({advanced:[{torch:!track.getSettings().torch}]})}catch{show('Flashlight unavailable on this device')}
}
function snap(){
 const v=$('video');if(!v.videoWidth)return show('Choose a photo or allow camera access')
 fieldCapture();return burst(v)
}
// Estimate local paper brightness so reflections do not erase faint ink.
function inkMask(canvas){
 const w=canvas.width,h=canvas.height,ctx=canvas.getContext('2d'),im=ctx.getImageData(0,0,w,h)
 const grey=new Uint8Array(w*h),sum=new Uint32Array((w+1)*(h+1))
 for(let y=0;y<h;y++){
  let line=0
  for(let x=0;x<w;x++){
   const i=y*w+x,k=i*4
   grey[i]=(im.data[k]+2*im.data[k+1]+im.data[k+2])>>2
   line+=grey[i]
   sum[(y+1)*(w+1)+x+1]=line+sum[y*(w+1)+x+1]
  }
 }
 for(let y=0;y<h;y++){
  const t=Math.max(0,y-15),b=Math.min(h,y+16)
  for(let x=0;x<w;x++){
   const l=Math.max(0,x-15),r=Math.min(w,x+16)
   const mean=(sum[b*(w+1)+r]-sum[t*(w+1)+r]-sum[b*(w+1)+l]+sum[t*(w+1)+l])/((r-l)*(b-t))
   const i=y*w+x,k=4*i
   const ink=grey[i]<mean-5
   im.data[k]=im.data[k+1]=im.data[k+2]=ink?0:255
  }
 }
 ctx.putImageData(im,0,0)
 const out=document.createElement('canvas')
 out.width=w;out.height=h
 const g=out.getContext('2d')
 g.filter='blur(1.55px) contrast(450%)';g.drawImage(canvas,0,0)
 return out
}
async function recognize(src){
 const start=performance.now(),url=new URL('vendor/',location.href).href
 const image=new Image()
 image.src=src
 await image.decode()
 const c=document.createElement('canvas')
 const ratio=Math.min(1,2000/Math.max(image.width,image.height))
 c.width=Math.round(image.width*ratio);c.height=Math.round(image.height*ratio)
 c.getContext('2d').drawImage(image,0,0,c.width,c.height)
 const qr=decodePack(c)
 if(qr){elapsed=Math.round(performance.now()-start);return qr}
 worker??=await Tesseract.createWorker('eng',1,{workerPath:url+'worker.min.js',corePath:url+'tesseract-core-lstm.wasm.js',langPath:url.slice(0,-1),workerBlobURL:false})
 await worker.setParameters({tessedit_pageseg_mode:'6'})
 const flat=rectify(c)
 if(flat){
  const found=readLabel((await worker.recognize(flat)).data.text)
  if(found.batch&&found.expiry&&match(found)[0]!==3){elapsed=Math.round(performance.now()-start);return {...found,method:'Rectified OCR'}}
 }
 const resized=ratio===1?null:c.toDataURL('image/jpeg',.96)
 const half=Math.floor(c.height/2)
 const bottom={rectangle:{left:0,top:half,width:c.width,height:c.height-half}}
 const passes=c.height>c.width?[bottom,{}]:[{},bottom]
 let result={batch:'',expiry:'',product:'',maker:''}
 for(const options of passes){
  const found=readLabel((await worker.recognize(ratio===1?src:resized,options)).data.text)
  if(!result.batch||match(result)[0]===3)result.batch=found.batch
  if(!result.expiry&&(!found.batch||found.batch===result.batch))result.expiry=found.expiry
  if(result.expiry&&match(result)[0]!==3)break
 }
 if(match(result)[0]!==0||!result.expiry){
  const retry=readLabel((await worker.recognize(inkMask(c))).data.text)
  const valid=match(retry)[0]!==3
  if(valid&&retry.expiry&&c.width>c.height){
   if(result.batch&&result.batch!==retry.batch)retry.alternative=result.batch
   result=retry
  }else if(valid&&match(result)[0]===3)result=retry
  else if(valid&&retry.batch!==result.batch){
   result.alternative=retry.batch
   if(match(result)[0]===2)result.batch=''
  }else if(valid&&retry.expiry&&!result.expiry)result.expiry=retry.expiry
 }
 if(!result.batch&&!result.alternative){
  const base=flat||c
  for(const turns of (base.width>base.height?[2,1,3]:[1,3,2])){
   const found=readLabel((await worker.recognize(rotateLabel(base,turns))).data.text)
   if(match(found)[0]!==3){result={...found,method:'Rotated OCR'};break}
  }
 }
 elapsed=Math.round(performance.now()-start)
 return result
}
async function capture(src){
 busy=true;stopCamera();photo=src;$('guide').textContent='Reading label…'
 try{draft=await recognize(src);go(match(draft)[0]===3?'unreadable':'confirm')}
 catch{draft={};worker=null;go('unreadable');show('Could not read image')}
 finally{busy=false}
}
function demo(){
 return head('Five sample scans')+card(`<p>Five synthetic labels · live local OCR. Demo checks appear in your history.</p><img id="example" class="photo" alt="Sample batch label" src="${sample(samples[0])}"><a href="cards.html" target="_blank" rel="noopener">Open printable scan cards ↗</a><div id="times" class="stack"></div>${btn('field','Five-pack camera trial','camera','primary')}${btn('run','Run again','refresh-cw','outline')}${btn('history','View scan history','history')}`)
}
async function runFive(){
 busy=true;$('times').innerHTML='';let times=[]
 try{
 for(const batch of samples){
 const src=sample(batch);$('example').src=src
 const x=record(await recognize(src),'Demo OCR',elapsed)
 times.push(elapsed)
 $('times').innerHTML+=`<div class="row"><code>${esc(x.batch)}</code>${badge(x.v)}<small>${expiryInfo(x.expiry).label} · ${elapsed} ms</small></div>`
 }
 $('times').innerHTML+=`<b>Median ${times.sort((a,b)=>a-b)[2]} ms</b>`
 }catch{show('OCR failed. Reload and try again.');worker=null}
 finally{busy=false}
}
window.addEventListener('pagehide',stopCamera)


function frameAdvice(a,w){
 let bright=0,mid=0,sum=0,edges=0,n=0
 for(let i=4*w;i<a.length-4*w;i+=4){
  const v=a[i+1]
  sum+=v;n++
  if(v>250)bright++
  if(v>50&&v<210)mid++
  if(Math.abs(v-a[i+5])>32)edges++
 }
 if(sum/n<48)return 'More light needed'
 if(bright/n>.15&&mid/n>.12)return 'Tilt to reduce glare'
 if(edges/n<.016)return 'Move closer and hold steady'
 return ''
}
function checkFrame(){
 const video=$('video')
 if(!video?.videoWidth||busy)return
 const c=document.createElement('canvas');c.width=192;c.height=108
 const ctx=c.getContext('2d')
 ctx.drawImage(video,video.videoWidth*.08,video.videoHeight*.2,video.videoWidth*.84,video.videoHeight*.6,0,0,192,108)
 $('guide').textContent=frameAdvice(ctx.getImageData(0,0,192,108).data,192)
}
