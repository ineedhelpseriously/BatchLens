let worker,busy=false
const samples=['JDJS403','F31823','78452963','63284725','92836472']
function sample(batch){
 let c=document.createElement('canvas');c.width=900;c.height=260
 let g=c.getContext('2d');g.fillStyle='#fafafa';g.fillRect(0,0,900,260);g.fillStyle='black';g.font='bold 76px Arial'
 g.fillText('BATCH '+batch,45,105);g.fillText('EXP '+(data.find(r=>r.batch==batch)?.expiry||'08/2028'),45,210)
 return c.toDataURL()
}
async function read(src){
 let start=performance.now()
 $('check').reset();$('result').textContent='Reading…';$('preview').src=src;$('preview').hidden=false;all('svg')[0].style.display='none'
 let url=new URL('vendor/',location.href).href
 worker??=await Tesseract.createWorker('eng',1,{workerPath:url+'worker.min.js',corePath:url+'tesseract-core-lstm.wasm.js',langPath:url.slice(0,-1),workerBlobURL:false})
 await worker.setParameters({tessedit_pageseg_mode:'6'})
 let {data:{text}}=await worker.recognize(src)
 $('note').textContent=text||'No text detected'
 $('code').value=text.toUpperCase().match(/(?:BATCH|LOT|B\.?\s*NO)(?:\s*NO)?[.:#\s-]*([A-Z0-9./-]+)/)?.[1]||''
 $('expiry').value=text.match(/EXP(?:IRY)?[.:\s-]*(\d{1,2}[/-]\d{2,4})/i)?.[1]||''
 return verdict(start,true)
}
async function scan(images){
 if(busy||!rows.length)return
 busy=true;$('times').innerHTML=''
 try{
 let times=[]
 for(let src of images){
 let [v,ms]=await read(src);times.push(ms)
 if(images.length>1)$('times').innerHTML+=esc($('code').value)+' · '+v+' · '+ms+' ms<br>'
 }
 if(times.length==5)$('times').innerHTML+='<b>Median '+times.sort((a,b)=>a-b)[2]+' ms</b>'
 $('result').scrollIntoView({block:'nearest'})
 }catch(e){$('result').textContent='Could not read image. Enter details manually. '+e.message;worker=null}
 finally{busy=false}
}
samples.forEach((x,i)=>{let b=document.createElement('button');b.textContent='0'+(i+1);b.onclick=()=>scan([sample(x)]);$('samples').append(b)})
$('five').onclick=()=>scan(samples.map(sample))
all('[type=file]').forEach(i=>i.onchange=()=>{if(i.files[0])scan([URL.createObjectURL(i.files[0])]);i.value=''})
translate()
fetch('alerts.json').then(r=>r.json()).then(d=>{data=d;refresh()}).catch(()=>$('status').textContent='Ledger unavailable')
navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>$('status').textContent='● Offline ready').catch(()=>$('status').textContent='Offline setup failed')
