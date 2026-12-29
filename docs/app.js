const $=id=>document.getElementById(id), all=s=>[...document.querySelectorAll(s)]
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const norm=s=>s.toUpperCase().replace(/[^A-Z0-9]/g,'')
function distance(a,b){
 let d=Array.from({length:b.length+1},(_,i)=>i)
 for(let i=1;i<=a.length;i++){
  let n=[i]
  for(let j=1;j<=b.length;j++)n.push(Math.min(d[j]+1,n[j-1]+1,d[j-1]+(a[i-1]!=b[j-1])))
  d=n
 }
 return d[b.length]
}
let data=[],rows=[],state=JSON.parse(localStorage.batchlens||'null')||{month:2,site:0,stock:[[],[],[]],ack:[],lang:0}
const persist=()=>localStorage.batchlens=JSON.stringify(state)
const months=['Jun','Jul','Aug'],stock=()=>state.stock[state.site]
function match(x){
 let a=norm(x.batch)
 if(!rows.length||a.length<4||!/\d/.test(a)||!/^[\w ./-]+$/.test(x.batch)||x.batch.includes('_'))return [3,[]]
 let hits=rows.filter(r=>distance(a,norm(r.batch))<=1)
 let exact=hits.filter(r=>norm(r.batch)==a)
 let consistent=exact.filter(r=>['product','maker','expiry'].every(k=>!x[k]||(k=='expiry'?norm(r[k])==norm(x[k]):norm(r[k]).includes(norm(x[k])))))
 return consistent.length?[0,consistent]:hits.length?[1,exact.length?exact:hits]:[2,[]]
}
const words=[
 ['MATCH','NEAR MATCH','NOT LISTED','CHECK AGAIN','Compare all fields with the notice and refer to a pharmacist.','Recheck the original pack with a pharmacist.','This list is incomplete. Absence does not establish safety or approval.','Read the full batch from the original pack.','Check a medicine batch','Take photo','Upload image','Check batch →','Frame the batch and expiry','Save to stock','Batch number','Expiry','Product','Manufacturer'],
 ['जुळले','जवळपास जुळले','यादीत नाही','पुन्हा तपासा','माहिती सूचनेशी तपासा व फार्मासिस्टला दाखवा.','मूळ पॅक फार्मासिस्टसोबत पुन्हा तपासा.','यादी अपूर्ण आहे. नोंद नसणे म्हणजे औषध सुरक्षित किंवा मंजूर आहे असे नाही.','मूळ पॅकवरील पूर्ण बॅच वाचा.','औषधाची बॅच तपासा','फोटो घ्या','फोटो निवडा','बॅच तपासा','बॅच आणि मुदत कॅमेऱ्यात घ्या','साठ्यात जतन करा','बॅच क्रमांक','मुदत','औषध','उत्पादक'],
 ['मिलान','करीबी मिलान','सूची में नहीं','फिर जाँचें','सूचना से सभी विवरण मिलाएँ और फार्मासिस्ट को दिखाएँ।','फार्मासिस्ट के साथ मूल पैक फिर जाँचें।','सूची अधूरी है। नाम न होना सुरक्षा या स्वीकृति का प्रमाण नहीं है।','मूल पैक पर पूरा बैच पढ़ें।','दवा का बैच जाँचें','फोटो लें','फोटो चुनें','बैच जाँचें','बैच और तारीख फ्रेम में रखें','स्टॉक में जोड़ें','बैच नंबर','समाप्ति','दवा','निर्माता']]
const t=i=>words[state.lang][i]
function translate(){
 $('lang').selectedIndex=state.lang
 ;['title','camera','upload','submit','hint'].forEach((k,i)=>$(k).firstChild.nodeValue=t(i+8))
 all('form label').forEach((l,i)=>l.firstChild.nodeValue=t(14+i)+' ')
 $('warning').textContent='Historical demo · Jun–Aug 2024 · '+t(6)
 $('result').innerHTML=''
}
$('lang').onchange=e=>{state.lang=e.target.selectedIndex;translate();refresh()}
function detail(r){return '<h3>'+esc(r.batch)+' · '+esc(r.product)+'</h3><p>EXP '+esc(r.expiry)+' · '+esc(r.maker)+'</p><p>'+esc(r.reason)+'</p><a target="_blank" rel="noopener" href="'+r.url+'#page='+r.page+'">'+r.source+' · p. '+r.page+' ↗</a>'}
function fields(){return {batch:$('code').value.trim().toUpperCase(),...Object.fromEntries(['product','expiry','maker'].map(k=>[k,$(k).value.trim()]))}}
function verdict(start,ocr=false){
 let x=fields(),[v,h]=match(x),ms=Math.round(performance.now()-start)
 let a=norm(x.batch),b=h.length?norm(h[0].batch):'',pos=0
 while(pos<a.length&&a[pos]==b[pos])pos++
 let guide=v!==1?'':a==b?'Label details conflict.':a.length!==b.length?'Check for a missing or repeated character near position '+(pos+1):'Check character '+(pos+1)+' · '+a[pos]+' or '+b[pos]+'?'
 $('result').innerHTML='<div class="box v'+v+'"><small>'+(ocr?'OCR · verify text':'Manual')+' · '+ms+' ms</small><h2>'+t(v)+'</h2><strong>'+guide+'</strong><p>'+t(v+4)+'</p><button id="speak">▶ Audio</button>'+(v!=3?'<button id="save">'+t(13)+'</button>':'')+h.map(detail).join('')+'</div>'
 $('speak').onclick=()=>{if(!window.speechSynthesis)return alert('Speech unavailable');let u=new SpeechSynthesisUtterance(t(v)+'. '+t(v+4));u.lang=['en-IN','mr-IN','hi-IN'][state.lang];u.onerror=()=>alert('Check installed speech voices');speechSynthesis.speak(u)}
 if($('save'))$('save').onclick=()=>{stock().unshift({...x,date:new Date().toISOString(),v,ms,open:v<2});persist();$('save').disabled=true;$('save').textContent='Saved'}
 return [t(v),ms]
}
$('check').onsubmit=e=>{e.preventDefault();verdict(performance.now())}
$('check').oninput=()=>$('result').innerHTML=''
function refresh(){
 rows=data.filter(r=>months.indexOf(r.source.slice(0,3))<=state.month)
 $('version').textContent='Clinic '+'ABC'[state.site]+' · '+months[state.month]+' 2024 · '+rows.length+' alerts'
 $('result').innerHTML=''
 $('search').oninput()
 $('stock').innerHTML=stock().map((x,i)=>'<article><b>'+esc(x.batch)+' · '+t(x.v)+'</b><p>'+esc(x.product)+' '+esc(x.expiry)+' · '+x.date.slice(0,10)+' · '+x.ms+' ms</p>'+(x.open?'<button data-close="'+i+'">Record review complete</button>':x.v<2?'Reviewed':'No open review')+match(x)[1].map(detail).join('')+'</article>').join('')||'<p>No saved batches for this clinic.</p>'
 all('[data-close]').forEach(b=>b.onclick=()=>{stock()[b.dataset.close].open=false;refresh()})
 $('clinics').innerHTML=state.stock.map((s,i)=>'<div><button data-site="'+i+'">'+(state.site==i?'✓ ':'')+'Clinic '+'ABC'[i]+'</button> '+s.filter(x=>x.open).length+' open · '+(state.ack[i]===state.month?'Received':'<button data-ack="'+i+'">Confirm receipt</button>')+'</div>').join('')
 all('[data-site]').forEach(b=>b.onclick=()=>{state.site=+b.dataset.site;refresh()})
 all('[data-ack]').forEach(b=>b.onclick=()=>{state.ack[b.dataset.ack]=state.month;refresh()})
 $('next').disabled=state.month==2
 persist()
}
function update(m){
 state.month=m;state.ack=[];refresh()
 for(let s of state.stock)for(let x of s){let [v]=match(x);if(v!==x.v){x.open=v<2;x.v=v}}
 refresh()
}
$('next').onclick=()=>update(state.month+1)
$('reset').onclick=()=>update(0)
$('search').oninput=()=>{$('list').innerHTML=rows.filter(r=>norm(r.product+r.batch+r.maker).includes(norm($('search').value))).map(r=>'<article>'+detail(r)+'</article>').join('')}
$('csv').onclick=()=>{
 let a=document.createElement('a'),keys=['batch','product','maker','expiry','date','v','ms','open']
 a.download='stock.csv';a.href=URL.createObjectURL(new Blob([[keys.join(','),...stock().map(x=>keys.map(k=>'"'+String(k=='v'?t(x.v):x[k]).replace(/^\s*[=+@-]/,"'$&").replaceAll('"','""')+'"').join(','))].join('\r\n')]))
 a.click()
}
all('nav button').forEach((b,i)=>b.onclick=()=>{all('section').forEach((s,j)=>s.hidden=i!=j);all('nav button').forEach(k=>k.classList.toggle('active',k==b));if(i)refresh()})


