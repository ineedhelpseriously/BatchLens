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

