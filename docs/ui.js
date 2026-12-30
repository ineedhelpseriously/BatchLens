const icon=(n,c='')=>`<svg class="${c}" aria-hidden="true"><use href="icons.svg#${n}"/></svg>`
const btn=(a,l,i='',c='')=>`<button type="button" data-do="${a}" class="${c}">${i?icon(i):''}${l}</button>`
const card=s=>`<article class="card stack">${s}</article>`
const tabs=(a,labels,k)=>`<div class="tabs">${labels.map((s,i)=>btn(a+i,s,'',i===k?'on':'')).join('')}</div>`
const head=s=>`<div class="flex">${btn('back','', 'arrow-left','round')}<h1>${s}</h1></div>`
const names=['Match','Near match','Not listed','Unreadable']
const badge=v=>`<span class="badge v${v}">${names[v]}</span>`
state.logs??=[[],[],[]];state.name??='Priya';state.role??='ASHA worker';state.clinic??='Shivajinagar Health Centre'
const logs=()=>state.logs[state.site],pending=()=>stock().filter(x=>x.open)
let page='home',trail=[],filter=0,tab=0,current,draft={},photo='',ready=false,timer,step=0
const show=s=>{clearTimeout(timer);$('toast').textContent=s;$('toast').hidden=false;timer=setTimeout(()=>$('toast').hidden=true,3500)}
const version=()=>['Jun 2024','Jul 2024','Jun 2025'][state.month]+' · '+rows.length+' records'
const meta=()=>esc(state.clinic)+' · Clinic '+'ABC'[state.site]
function refresh(){
 rows=data.filter(r=>state.month===2||['May 2024','Jun 2024','Jul 2024'].slice(0,state.month+2).includes(r.source.slice(0,8)))
 persist()
}
function update(m){
 if(state.month!==m)state.ack=[];state.month=m;refresh()
 for(const s of state.stock)for(const x of s){
  const [v]=match(x)
  if(v!==x.v){x.changed=v<2;x.v=v;x.open=v<2;x.stage=v<2?0:undefined}
 }
 persist()
}
function chrome(){
 document.body.classList.toggle('large',!!state.large)
 $('top').innerHTML=`<div class="wrap">${btn('home','BatchLens','scan-line','brand')}<div class="flex"><span id="status" class="badge">${icon('shield-check')}${ready?'Offline ready':'Preparing…'}</span>${btn('notifications',alertsCount()?`<span class="dot">${alertsCount()}</span>`:'','bell','round')}${btn('settings','<img src="images/avatar_priya.jpg" class="avatar" alt="Demo profile">','','round')}</div></div>`
 $('nav').innerHTML=['Home','Alerts','Scan','History','Settings'].map((s,i)=>btn(s.toLowerCase(),s,['house','bell','camera','history','settings'][i],i==2?'center':page===s.toLowerCase()?'on':'')).join('')
 sendReminders()
 const bell=document.querySelector('[data-do="notifications"]')
 bell.setAttribute('aria-label','Notifications ('+alertsCount()+')')
 all('button[data-do]').forEach(b=>{if(!b.textContent&&!b.hasAttribute('aria-label'))b.setAttribute('aria-label',b.dataset.do)})
}
function go(p,back=false){
 if(run&&!['scan','result','confirm','unreadable','field'].includes(p))run=null
 if(run&&p==='field'&&run.entries.length!==5)run=null
 if(!back&&p!==page)trail.push(page==='result'||page==='confirm'||page==='unreadable'?'home':page)
 if(p==='home')trail=[];if(p==='welcome')step=0
 stopCamera();page=p;filter=tab=0
 if(p==='manual'&&!back){draft={};photo='';elapsed=0}
 if(p==='review'&&pending().length)tab=Math.min(...pending().map(stage))
 if(p==='notifications'){page='alerts';tab=1}
 if(p==='saved'){page='history';tab=1}
 render();document.getElementById("view").scrollTop=0;if(p==="scan")openCamera()
}
function render(){
 const content=({home,field,history:historyView,alerts,settings,review,manual:entry,confirm:entry,result,scan:camera,unreadable,welcome,clinic,demo})[page]()
 $('view').innerHTML=`<section class="stack ${page=='home'?'':'narrow'}">${run&&page!=='field'?fieldBanner():''}${content}</section><p class="foot">Historical demo · ${version()} · ${t(6)}</p>`
 chrome()
}
function timeline(arr,saved=false){
 return arr.length?arr.map(x=>`<button class="item flex" data-do="${saved?'stock':'log'}:${(saved?stock():logs()).indexOf(x)}">${icon(['circle-alert','triangle-alert','search','scan-text'][x.v],'tile v'+x.v)}<span class="grow"><b>${esc(x.product||match(x)[1][0]?.product||x.batch)}</b><br><small>${esc(x.batch)} · ${expiryInfo(x.expiry).label} · ${new Date(x.date).toLocaleString([], {month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'})}</small></span>${badge(x.v)}</button>`).join(''):`<div class="empty">${icon('scan-text')}<p>${saved?'No saved stock yet.':'Your checks will appear here.'}</p></div>`
}
function home(){
 const today=logs().filter(x=>new Date(x.date).toDateString()===new Date().toDateString()),h=new Date().getHours()
 return `<div><h1>Good ${h<12?'morning':h<18?'afternoon':'evening'}, ${esc(state.name)}</h1><p>${meta()}</p>
 <div class="grid"><div class="stack"><div class="hero"><div class="row"><div><h2>Check medicine</h2><p>Scan a batch number against official medicine alerts.</p></div><img src="images/hero_blister_scan_v2.jpg" alt="Medicine blister strip"></div>${btn('scan','Scan medicine','camera','white')}${btn('manual','Enter batch manually','keyboard','ghost')}</div>
 <div class="card row">${icon('database','tile')}<div class="grow"><b>${ready?'Database available offline':'Alert database'}</b><br><small>${version()}</small></div>${btn('sync','Update','refresh-cw')}</div>
 </div>
 <div class="stack"><h2>Today’s activity</h2><div class="stats">${[today.length,pending().length,today.filter(x=>x.v===0).length].map((v,i)=>btn(['history','review','matches'][i],`<b>${v}</b><small>${['Checks today','Open reviews','Matches today'][i]}</small>`)).join('')}</div>
 <div class="notice ${pending().length?'v1':'card'} row">${icon(pending().length?'triangle-alert':'clipboard-list')}<div class="grow"><b>${pending().length?'Attention required':'Quarantine & review'}</b><p>${pending().length?pending().length+' pending review':'No open reviews'}</p></div>${btn('review','Review','arrow-right')}</div>
 ${card('<h2>Try the live demo</h2><p>Run five sample labels through on-device OCR.</p>'+btn('demo','Run five scans','scan-text','outline'))}<div class="card"><div class="row"><h2>Recent checks</h2>${btn('history','View all')}</div>${timeline(logs().slice(0,3))}</div>${btn('welcome','Setup & walkthrough','circle-help')}</div></div></div>`
}
function entry(){
 const confirm=page=='confirm', [v,hits]=match({batch:draft.batch||''})
 let a=norm(draft.batch||''),b=norm(hits[0]?.batch||''),i=0
 while(i<a.length&&a[i]==b[i])i++
 return head(confirm?'Confirm label details':'Enter batch manually')+`<form id="entry" class="card stack">
 ${photo==='images/camera_blister_preview.jpg'?'<small>Illustration only. The printed product differs from the historical batch record.</small>':''}${photo?`<img class="photo" src="${photo}" alt="Captured package">`:''}
 ${draft.alternative?'<b>Readings differ. Verify the batch and expiry on the pack.</b>':''}${confirm&&draft.method?'<small>'+esc(draft.method)+'</small>':''}<div id="dateCheck"  aria-live="polite">${expiryCard(draft.expiry)}</div>
 ${confirm?'<b>Verify batch and EXP against the pack. Check the product and maker before relying on a code match.</b>':''}
 ${v===1&&a.length===b.length?`<div class="notice v1">Check character ${i+1} · ${a[i]} or ${b[i]}? ${btn('correct','Use '+b[i])}</div>`:''}
 ${['batch','product','maker','expiry'].map((k,i)=>`<label>${t(14+[0,2,3,1][i])}${i?' (optional)':''}<input name="${k}" id="${k}" maxlength="120" placeholder="${['e.g. JDJS403','Name on package','Manufacturer on label','MM/YYYY'][i]}" value="${esc(draft[k]||'').replaceAll('"','&quot;')}" ${i?'':'required'}></label>`).join('')}
 ${confirm?'':'<label>Attach photo for this check<input type="file" id="attach" accept="image/*"></label>'}
 <button class="primary" type="submit">${icon('search')}${t(11)}</button>${btn('scan',confirm?'Rescan':'Use camera','camera')}</form>`
}
function detail(r){
 const file='bulletins/'+encodeURIComponent(r.source.replaceAll(' ','-'))+'.pdf'
 return `<div><h3>${esc(r.product)}</h3><p>Batch <code>${esc(r.batch)}</code> · EXP ${esc(r.expiry)}</p><p>${esc(r.maker)}</p><p>${esc(r.reason)}</p><p>${r.source.startsWith('Aug')?'Suspected spurious · label claim only':'Not of Standard Quality'}</p><a href="${r.url}#page=${r.page}" target="_blank" rel="noopener">CDSCO · ${r.source} · p. ${r.page} ↗</a><br><a href="${file}#page=${r.page}" target="_blank" rel="noopener">Offline PDF · p. ${r.page}</a></div>`
}
function result(){
 const x=current,[v,hits]=match(x),a=norm(x.batch),b=norm(hits[0]?.batch||'')
 let i=0;while(i<a.length&&a[i]===b[i])i++
 const highlight=s=>s.slice(0,i)+'<mark>'+(s[i]||'–')+'</mark>'+s.slice(i+1)
 return head('Batch check')+expiryCard(x.expiry)+`<div class="notice v${v} stack"><h1>${t(v)}</h1>${v==1? a===b?'Label details conflict. Check the expiry, product and maker.':`<b>Check character ${i+1}${a.length!==b.length?' · missing or repeated character?':''}</b><code>Read &nbsp; ${highlight(a)}</code><code>Listed ${highlight(b)}</code>`:''}${v===2?'This batch was not found in the available alert records.':''}<b>${t(v+4)}</b></div>
 ${card(`<h2>${esc(x.batch)}</h2><p>${[x.product,x.maker,x.expiry].filter(Boolean).map(esc).join(' · ')}</p><small>${x.ms} ms · ${version()} · ${esc(x.method||'Saved stock')}</small>${hits.map(detail).join('<hr>')}`)}
 ${run?btn('fieldNext',run.entries.length===5?'See trial results':'Next pack','arrow-right','primary'):`${v===1?btn('scan','Guided rescan','scan-line','primary'):''}${btn('edit','Correct label details','keyboard','outline')}
 ${btn('save',v<2?'Add to review log':t(13),'bookmark','primary')}${btn('speak','Read aloud','volume-2')}${btn('scan','Scan another medicine','camera')}${btn('share','Share report','arrow-right')}`}`
}
function unreadable(){
 return head('Scan guidance')+card(`<h2>We need a clearer reading</h2>${draft.alternative?'<b>Readings differ. Retake the photo in even light.</b>':''}${photo==='images/camera_blister_preview.jpg'?'<small>Illustration only. The printed product differs from the historical batch record.</small>':''}${photo?`<img class="photo" src="${photo}" alt="Last capture">`:''}${expiryCard(draft.expiry)}<p>${t(7)}</p><b>Reduce reflections</b>Tilt the foil away from direct light.<b>Move closer</b>Fill the frame with the printed batch line.<b>Check for missing characters</b>Use the original carton or ask a pharmacist.${btn('scan','Try again','camera','primary')}${run?btn('unresolved','Count as unresolved','x'):btn('edit','Enter manually','keyboard')}`)
}

function historyView(){
 return head('Scan history')+tabs('tab:', ['Recent timeline','Saved stock ('+stock().length+')'],tab)+btn('review','Review stock · '+pending().length,'clipboard-list','outline')+searchbar(['All',...names])+`<div class="card" id="items">${items()}</div>`+btn('csv','Export CSV','download')
}
const searchbar=labels=>`<input type="search" placeholder="Search batch, product or maker" id="search">${tabs('filter:',labels,filter)}`
function items(q=''){
 const find=x=>norm(x.batch+x.product+x.maker).includes(norm(q))
 if(page==='alerts')return rows.filter(x=>find(x)&&(!filter||x.source.includes(filter===1?'NSQ':'bulletin'))).map(r=>`<details class="item"><summary>${esc(r.product)} · <b>${esc(r.batch)}</b></summary>${detail(r)}</details>`).join('')||'No matching records'
 return timeline((tab?stock():logs()).filter(x=>find(x)&&(!filter||x.v===filter-1)),!!tab)
}
function reminders(now=new Date()){
 const limit=new Date(now.getFullYear(),now.getMonth(),now.getDate()+30)
 return stock().flatMap((x,i)=>{
  const exp=parseExpiry(x.expiry), reasons=[]
  if(x.open)reasons.push(stage(x)===1?'Quarantined · review pending':(x.changed?'New ledger hit':'Review needed')+' · '+names[x.v])
  if(exp&&exp.date<=limit&&(x.v>=2||stage(x)!==3)){
   const e=expiryInfo(x.expiry,now)
   reasons.push((e.tone===2?'Expires within 30 days':e.label)+' · '+e.detail)
  }
  if(!reasons.length)return []
  return [{i,x,reasons,urgent:x.open&&x.v===0||expiryInfo(x.expiry,now).tone===0}]
 }).sort((a,b)=>Number(b.urgent)-Number(a.urgent))
}
const alertsCount=()=>reminders().length
function inbox(){
 const list=reminders()
 return card(`<h2>Clinic ${'ABC'[state.site]} · Saved stock</h2><small>Open reviews and expiry dates within 30 days, including overdue dates.</small>${list.map(({x,i,reasons,urgent})=>`<div class="notice v${urgent?0:1} stack"><div class="flex">${icon(urgent?'circle-alert':'triangle-alert')}<b>${esc(x.batch)}</b></div>${reasons.map(esc).join('<br>')}${btn((x.open?'queue:':'siteAlert:')+i,x.open?'Open review':'Check details','arrow-right','outline')}</div>`).join('')||'<p>No reminders for this clinic.</p>'}${btn('clinic','Clinic updates','database')}`)
}
function alerts(){
 return head('Alert database')+`<p>CDSCO · ${version()} · Historical selection</p>`+tabs('tab:',['Alert ledger','Notifications ('+alertsCount()+')'],tab)+(tab?inbox():stockSummary()+searchbar(['All','NSQ','Spurious'])+`<div class="card" id="items">${items()}</div>`)
}
function stage(x){return x.stage??(x.open?0:2)}
function review(){
 return head('Quarantine & review')+tabs('tab:',['Pending','Quarantined','Reviewed','Resolved'].map((s,i)=>s+' ('+stock().filter(x=>stage(x)===i&&x.v<2).length+')'),tab)+`<p>Receipt and pharmacist review are recorded separately. Demo entries are stored on this device.</p>`+(stock().map((x,i)=>stage(x)===tab&&x.v<2?card(`<h2>${esc(x.batch)} · ${names[x.v]}</h2>${match(x)[1].map(detail).join('')}<label>Stock quantity<input type="number" id="qty${i}" min="0" value="${Number(x.qty)||0}"></label><label>Pharmacist notes<textarea id="notes${i}">${esc(x.notes||'')}</textarea></label>${btn('notes:'+i,'Save notes')}${tab<3?btn('stage:'+i,['Mark as quarantined','Record pharmacist review','Resolve'][tab],'check','primary'):''}${tab===0?btn('reviewed:'+i,'Record pharmacist review'):''}`):'').join('')||card('No entries in this category.'))+btn('csv','Export stock CSV','download','outline')+btn('print','Print / save as PDF')
}
function profile(){
 return `<label>Display name<input id="name" maxlength="50"></label><label>Health centre<input id="clinic" maxlength="80"></label><label>Role<select id="role">${['ASHA worker','Pharmacist','Coordinator'].map(r=>`<option ${state.role==r?'selected':''}>${r}</option>`).join('')}</select></label>${btn('profile','Save profile','user','outline')}`
}
const languages=()=>tabs('lang:',['English','मराठी','हिन्दी'],state.lang)
function settings(){
 return head('Settings & offline')+card(`<div class="flex"><img class="avatar" src="images/avatar_priya.jpg"><div><h2>${esc(state.name)}</h2><small>${esc(state.role)} · ${meta()}</small></div></div><details><summary>Edit demo profile</summary>${profile()}</details>`)+card(`<h2>Language & accessibility</h2>${languages()}<small>Applies to batch fields, verdicts and voice guidance.</small>${['voice','large','notify'].map((k,i)=>`<label class="row">${['Voice guidance','Large high-contrast text','Device notifications'][i]}<input type="checkbox" id="${k}" ${state[k]?'checked':''}></label>`).join('')}`)+card(`<h2>Offline models & storage</h2><p>English OCR · ${ready?'Offline ready':'Preparing files'}<br>CDSCO · ${version()}</p>${btn('sync','Update offline database','refresh-cw','primary')}${btn('clinic','Clinic simulation','database','outline')}${btn('csv','Export clinic scans','download')}<details><summary>On-device privacy</summary><p>Images are processed locally and discarded when replaced or closed. Checks and notes stay in this browser. Avoid patient information.</p></details>${btn('welcome','Help & setup','circle-help')}`)
}
function welcome(){
 return card(`<h1>BatchLens</h1><b>Scan. Verify. Protect.</b>${languages()}<img class="photo crop" src="images/onboarding_scan_illustration.jpg"><small>Step ${step+1} of 3</small>${['<h2>Scan a medicine package</h2>Capture the batch and expiry, then verify the text before checking.','<h2>Set up your profile</h2>'+profile(),'<h2>Offline alerts</h2>'+version()+' · '+t(6)][step]}${btn('tip',step===2?'Start verifying medicines':'Next','arrow-right','primary')}${btn('home','Go to dashboard')}`)
}
function clinic(){
 return head('Clinic simulation')+card(`<h2>${version()}</h2><p>Replay from June, save JDJS403, then apply July. Saved stock is rechecked for all three simulated sites.</p>${state.stock.map((s,i)=>`<div class="row">${btn('site:'+i,'Clinic '+'ABC'[i],state.site===i?'check':'')}${s.filter(x=>x.open).length} open ${state.ack[i]===state.month?'Received':btn('ack:'+i,'Confirm receipt')}</div>`).join('')}${state.month<2?btn('next',state.month===0?'Apply July 2024':'Restore full ledger','refresh-cw','primary'):''}${btn('reset','Replay from June') }${btn('review','Review current clinic')}<small>Replaying changes the active ledger and resets receipts on this device.</small>`)
}
function save(x){
 let old=stock().find(y=>y.batch===x.batch&&y.product===x.product&&y.maker===x.maker&&y.expiry===x.expiry)
 if(!old){const [v]=match(x);stock().unshift({...x,v,open:v<2});persist()}
 show(old?'Already saved':'Saved to clinic stock');return old||stock()[0]
}
function record(x,method,ms){
 const [v]=match(x)
 current={...x,method,ms,v,date:new Date().toISOString()}
 draft=x
 if(v!==3){logs().unshift(current);persist()}
 return current
}
function speak(){
 if(!window.speechSynthesis)return show('Speech unavailable')
 const v=match(current)[0],u=new SpeechSynthesisUtterance(t(v)+'. '+t(v+4)+'. '+tr(expiryInfo(current.expiry).label))
 u.lang=['en-IN','mr-IN','hi-IN'][state.lang];u.onerror=()=>show('Check installed speech voices');speechSynthesis.speak(u)
}
function csv(){
 const s=page==='review'||(page==='history'&&tab),keys=['date','batch','product','maker','expiry','verdict','ms','status','qty','notes']
 let a=document.createElement('a');a.download=s?'stock.csv':'history.csv'
 a.href=URL.createObjectURL(new Blob([[keys.join(','),...(s?stock():logs()).map(x=>keys.map(k=>'"'+String(k==='verdict'?names[x.v]:k==='status'&&s&&x.v<2?['Pending','Quarantined','Reviewed','Resolved'][stage(x)]:x[k]??'').replace(/^\s*[=+@-]/,"'$&").replaceAll('"','""')+'"').join(','))].join('\r\n')],{type:'text/csv'}));a.click()
}
document.oninput=e=>{if(e.target.id==='expiry')$('dateCheck').innerHTML=expiryCard(e.target.value);if(e.target.id==='search')$('items').innerHTML=items(e.target.value)}
document.onchange=e=>{
 const id=e.target.id
 if(id==='notify')return notificationChoice(e.target.checked)
 if(['large','voice'].includes(id)){state[id]=e.target.checked;persist();chrome()}
 if(id==='gallery'&&e.target.files.length)capture(URL.createObjectURL(e.target.files[0]))
 if(id==='attach'&&e.target.files.length)photo=URL.createObjectURL(e.target.files[0])
}
document.onsubmit=e=>{
 e.preventDefault()
 const start=performance.now(),x=Object.fromEntries(new FormData(e.target))
 x.batch=x.batch.trim().toUpperCase()
 if(x.expiry&&!parseExpiry(x.expiry)){show('Correct or clear the invalid expiry');$('expiry').focus();return}
 match(x);record(x,page==='confirm'&&photo&&elapsed?(draft.method||'OCR confirmed'):'Manual',page==='confirm'&&photo&&elapsed?elapsed:Math.max(1,Math.round(performance.now()-start)))
 if(run&&current.v!==3)fieldRecord(x,current.v)
 go(current.v===3?'unreadable':'result')
 if(state.voice)speak()
}
document.onclick=async e=>{
 const b=e.target.closest('[data-do]');if(!b)return
 const [a,n]=b.dataset.do.split(':'),i=Number(n),x=stock()[i]
 if(busy)return show('Reading labels…')
 if(run&&a==='scan'&&page==='result')return fieldNext()
 switch(a){
 case 'field':run=null;return go('field')
 case 'startField':return beginField()
 case 'fieldExport':return fieldDownload()
 case 'fieldNext':return fieldNext()
 case 'unresolved':fieldRecord({batch:'',expiry:''},3);return fieldNext()
 case 'back':if(run)return go('home');return go(trail.pop()||'home',true)
 case 'filter':filter=i;$('items').innerHTML=items($('search').value);all('[data-do^="filter:"]').forEach((k,j)=>k.classList.toggle('on',j===i));return
 case 'tab':tab=i;filter=0;break
 case 'lang':state.lang=i;break
 case 'profile':for(const k of ['name','role','clinic'])state[k]=$(k).value.trim()||state[k];show('Profile saved');break
 case 'tip':if(++step>2){step=0;return go('home')}break
 case 'next':update(state.month+1);break
 case 'reset':update(0);break
 case 'site':state.site=i;break
 case 'ack':state.ack[i]=state.month;break
 case 'sync':return sync()
 case 'notes':case 'stage':case 'reviewed':
 x.notes=$('notes'+i).value;x.qty=Math.max(0,Number($('qty'+i).value))
 if((a==='reviewed'||a==='stage'&&tab===1)&&!x.notes.trim())return show('Enter pharmacist review notes first');if(a!=='notes'){x.stage=a==='reviewed'?2:tab+1;x.open=x.stage<2;tab=x.stage}
 show('Stock updated');break
 case 'csv':return csv()
 case 'print':return print()
 case 'save':{
  const saved=save(current)
  if(saved.v>=2)return go('saved')
  go('review');tab=stage(saved);render();$('qty'+stock().indexOf(saved))?.scrollIntoView({block:'center'});return
 }
 case 'share':{const text='BatchLens · '+current.batch+' · '+expiryInfo(current.expiry).label+' · '+t(match(current)[0])+' · '+version()+' · '+t(6)
 try{if(navigator.share)await navigator.share({text});else{await navigator.clipboard.writeText(text);show('Report copied')}}catch{}return}
 case 'speak':return speak()
 case 'siteAlert':case 'log':case 'stock':current={...(a==='log'?logs()[i]:x)};current.v=match(current)[0];draft=current;photo='';elapsed=0;return go('result')
 case 'queue':go('review');tab=stage(x);render();$('qty'+i)?.scrollIntoView({block:'center'});return
 case 'matches':go('history');filter=1;return render()
 case 'edit':if(page==='result')draft=current;return go('confirm')
 case 'correct':{const a=norm(draft.batch),b=norm(match({batch:draft.batch})[1][0].batch);$('batch').value=b;return}
 case 'open':return openCamera()
 case 'snap':return snap()
 case 'gallery':return $('gallery').click()
 case 'torch':return torch()
 case 'code':return capture('images/code-'+i+'.png')
 case 'strip':return capture('images/camera_blister_preview.jpg')
 case 'sample':return capture(sample(samples[i]))
 case 'run':return runFive()
 case 'demo':go('demo');return runFive()
 default:go(a);return
 }
 persist();render()
}
async function boot(){
 try{
 const pkg=await verified(await fetch('release.json'));data=pkg.records;revision=pkg.revision
 const inboxLink=location.hash.match(/^#inbox-([012])$/)
 if(location.hash==='#field')page='field'
 if(inboxLink){state.site=Number(inboxLink[1]);page='alerts';tab=1;window.history.replaceState(null,'',location.pathname)}
 update(state.month);render()
 }catch{$('view').textContent='Ledger unavailable. Reconnect and reload.';return}
 try{
 await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'})
 await navigator.serviceWorker.ready
 ready=await caches.has(cacheKey)
 chrome()
 if(page==='home')render();scheduleUpdates()
 }catch{$('status').textContent='Online only'}
}
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&(['result','home'].includes(page)||(page==='alerts'&&tab===1)))render()
 if(!document.hidden&&$('dateCheck'))$('dateCheck').innerHTML=expiryCard($('expiry').value)
})
const cacheKey='batchlens-suite-7'
boot()




