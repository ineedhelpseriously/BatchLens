// Only parse explicit GS1 identifiers. QR contents never trigger navigation.
function gs1(raw){
 const s=raw.trim().replace(/^\]Q3/,'')
 const ids={}
 if(/^https?:\/\//i.test(s)){
  try{
   const url=new URL(s),a=url.pathname.split('/').map(decodeURIComponent)
   const start=a.indexOf('01')
   if(start<0)return null
   for(let i=start;i<a.length;i+=2)ids[a[i]]=a[i+1]
   for(const key of ['10','17'])if(url.searchParams.has(key))ids[key]=url.searchParams.get(key)
  }catch{return null}
 }else if(s.startsWith('(')){
  for(const m of s.matchAll(/\((01|10|17)\)([^()]+)/g))ids[m[1]]=m[2].trim()
 }else{
  let a=s
  while(a){
   a=a.replace(/^\x1d/,'')
   const id=a.slice(0,2)
   if(!['01','10','17','21','11','15'].includes(id))break
   a=a.slice(2)
   const size=id==='01'?14:['10','21'].includes(id)?a.split('\x1d')[0].length:6
   ids[id]=a.slice(0,size);a=a.slice(size)
  }
 }
 const batch=ids['10']?.toUpperCase()
 if(!batch||!/^[A-Z0-9./-]{4,20}$/.test(batch)||!/\d/.test(batch)||(!ids['01']&&!ids['17']))return null
 if(ids['01']&&!/^\d{14}$/.test(ids['01']))return null
 let expiry=''
 if(/^\d{6}$/.test(ids['17'])){
  const [y,m,d]=ids['17'].match(/../g)
  const str=(d==='00'?'':d+'/')+m+'/20'+y
  if(parseExpiry(str))expiry=str
 }
 return {batch,expiry,maker:'',product:'',method:'GS1 QR'}
}
function decodePack(c){
 if(typeof jsQR!=='function')return null
 const scale=Math.min(1,1100/Math.max(c.width,c.height))
 const q=document.createElement('canvas')
 q.width=Math.max(1,Math.round(c.width*scale));q.height=Math.max(1,Math.round(c.height*scale))
 const g=q.getContext('2d');g.drawImage(c,0,0,q.width,q.height)
 try{
  const code=jsQR(g.getImageData(0,0,q.width,q.height).data,q.width,q.height)
  return code?(gs1(code.data)||h2(code.data)):null
 }catch{return null}
}
function h2(text){
 // Accept explicitly named fields only, never follow a link or render raw markup.
 if(typeof text!=='string'||text.length>4096)return null
 const fields=Object.create(null)
 try{
  const pairs=text.trim().startsWith('{')?Object.entries(JSON.parse(text)):
   /^https?:/i.test(text)?[...new URL(text).searchParams]:
   text.split(/[;|\r\n]+/).map(line=>line.match(/^\s*([^:=]+)[:=](.*)$/)?.slice(1)).filter(Boolean)
  for(const [name,val] of pairs){
   if(typeof val!=='string'&&typeof val!=='number')continue
   const key=norm(name),value=String(val).trim()
   if(fields[key]&&fields[key]!==value)return null
   fields[key]=value
  }
 }catch{return null}
 const get=(...keys)=>keys.map(k=>fields[k]).find(Boolean)||''
 const batch=get('BATCH','BATCHNO','BATCHNUMBER','BN','LOTNO').toUpperCase()
 const expiry=get('EXP','EXPDATE','EXPIRY','EXPIRYDATE','DATEOFEXPIRY','EXPIRATIONDATE')
 const product=get('GENERICNAME','PROPERANDGENERICNAME','DRUGNAME','PRODUCTNAME','BRANDNAME','BRAND')
 const maker=get('NAMEOFMANUFACTURER','MANUFACTURER','MANUFACTURERNAME','MFGBY','MANUFACTUREDBY','NAMEANDADDRESSOFTHEMANUFACTURER')
 if(!/^[A-Z0-9./-]{4,30}$/.test(batch)||!/[0-9]/.test(batch)||!parseExpiry(expiry)||!(product||maker))return null
 return {batch,expiry,product:product.slice(0,120),maker:maker.slice(0,120),method:'H2 fields QR'}
}

