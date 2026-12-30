let revision=0,updating=false
async function verified(response){
 if(!response.ok)throw Error('No release')
 const {payload,signature}=await response.json()
 const key=await crypto.subtle.importKey('jwk',publisherKey,{name:'ECDSA',namedCurve:'P-256'},false,['verify'])
 if(!await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},key,Uint8Array.from(atob(signature),c=>c.charCodeAt(0)),new TextEncoder().encode(payload)))throw Error('Signature mismatch')
 const pkg=JSON.parse(payload)
 if(!Number.isSafeInteger(pkg.revision)||!Array.isArray(pkg.records)||!pkg.records.length||pkg.records.some(r=>!r.batch||!r.product||!r.source||!r.url?.startsWith('https://cdsco.gov.in/')))throw Error('Invalid release')
 return pkg
}
async function sync(automatic=false){
 if(updating||busy||automatic&&page!=='home')return
 updating=true
 try{
  const res=await fetch('release.json?check='+Date.now(),{cache:'no-store',signal:AbortSignal.timeout(12000)})
  const pkg=await verified(res.clone())
  if(pkg.revision<revision)throw Error('Older release')
  if(pkg.revision>revision){
   if(page!=='home'&&page!=='settings'||busy)return
   await (await caches.open(cacheKey)).put('release.json',res)
   data=pkg.records;revision=pkg.revision
   state.ack=[]
   update(state.month)
   render()
   show('Updated · '+rows.length+' records · stock rechecked')
  }else if(!automatic)show('Verified · '+data.length+' records')
  localStorage.lastVerified=String(Date.now())
 }catch{if(!automatic)show('Update unavailable. Using local records.')}
 finally{updating=false}
}
function scheduleUpdates(){
 const check=()=>{if(navigator.onLine&&!document.hidden&&Date.now()-Number(localStorage.lastVerified||0)>86400000)sync(true)}
 check();addEventListener('online',check);document.addEventListener('visibilitychange',check)
 setInterval(check,3600000);setInterval(sendReminders,60000);sendReminders()
}
function stockSummary(){
 const manufacturers=new Map(),regions=new Map()
 const add=(map,key,r)=>{if(!map.has(key))map.set(key,new Set());map.get(key).add(norm(r.batch))}
 for(const r of rows){
  const name=r.maker.replace(/^M\s*\/\s*s\.?\s*/i,'').split(/,|\b(?:Plot|Village|Vill\.|Khasra|Unit-|Survey No)/i)[0].trim()
  if(name.length>3&&!/investigation/i.test(name))add(manufacturers,name.toUpperCase(),r)
  const region=r.maker.match(/\b(Himachal Pradesh|Maharashtra|Gujarat|Karnataka|Uttarakhand|Uttar Pradesh|Sikkim|Goa|West Bengal|Rajasthan|Tamil Nadu|Kerala|Punjab|Haryana|Madhya Pradesh|Telangana|Assam|Odisha|Bihar|Andhra Pradesh)\b|\bH\.\s*P\./i)
  if(region)add(regions,/^H\./i.test(region[0])?'HIMACHAL PRADESH':region[0].toUpperCase(),r)
 }
 const list=m=>[...m].filter(([,v])=>v.size>1).sort((a,b)=>b[1].size-a[1].size).map(([name,v])=>'<p>'+esc(name)+' · '+v.size+'<br><small>'+[...v].map(esc).join(', ')+'</small></p>').join('')||'No repeated batches'
 return '<details><summary>Repeated batches by maker and state</summary><p>Distinct codes grouped by label text. Partial address coverage. Check the source before drawing conclusions.</p><h3>Label manufacturers</h3>'+list(manufacturers)+'<h3>States in label addresses</h3>'+list(regions)+'</details>'
}
async function sendReminders(){
 if(!state.notify||!('Notification' in window)||Notification.permission!=='granted'||!navigator.serviceWorker?.controller)return
 const site=state.site,key='notice-'+site,tag='batchlens-'+site
 const list=reminders()
 const signature=JSON.stringify(list.map(({x,reasons})=>[x.date,reasons]))
 if(localStorage[key]===signature)return
 try{
  const reg=await navigator.serviceWorker.ready
  if(list.length)await reg.showNotification('BatchLens · '+tr('Clinic')+' '+'ABC'[site],{body:list.length+' '+tr('stock reminders'),tag,data:{site}})
  else for(const n of await reg.getNotifications({tag}))n.close()
  localStorage[key]=signature
 }catch{}
}
async function notificationChoice(on){
 if(on){
  if(!('Notification' in window)||!navigator.serviceWorker||await Notification.requestPermission().catch(()=>null)!=='granted'){
   $('notify').checked=false;show('Notifications unavailable');return
  }
 }
 state.notify=on;persist()
 for(let i=0;i<3;i++)localStorage.removeItem('notice-'+i)
 if(on)sendReminders()
 else if(navigator.serviceWorker?.controller){
  const reg=await navigator.serviceWorker.ready
  for(const n of await reg.getNotifications())if(n.tag.startsWith('batchlens-'))n.close()
 }
}
