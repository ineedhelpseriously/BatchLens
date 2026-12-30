// Rectify a bright, convex pack against a darker surround.
// Require all four corners, substantial coverage and roughly rectangular geometry.
function rectify(src){
 const w=src.width,h=src.height,ctx=src.getContext('2d',{willReadFrequently:true})
 const im=ctx.getImageData(0,0,w,h),a=im.data
 const step=Math.max(1,Math.floor(Math.min(w,h)/180))
 const border=[]
 const lum=(x,y)=>a[(w*y+x)*4+1]
 for(let x=0;x<w;x+=step)border.push(lum(x,0),lum(x,h-1))
 for(let y=0;y<h;y+=step)border.push(lum(0,y),lum(w-1,y))
 border.sort((x,y)=>x-y)
 const threshold=Math.max(148,border[Math.floor(border.length*.7)]+56)
 if(threshold>238)return null
 let n=0
 const corners=[null,null,null,null],scores=[Infinity,Infinity,Infinity,Infinity]
 for(let y=step;y<h-step;y+=step)for(let x=step;x<w-step;x+=step){
  if(lum(x,y)<threshold||lum(x-step,y)<threshold||lum(x,y-step)<threshold)continue
  n++
  const costs=[x+y,w-x+y,w-x+h-y,x+h-y]
  for(let k=0;k<4;k++)if(costs[k]<scores[k]){scores[k]=costs[k];corners[k]=[x,y]}
 }
 if(n*step*step<w*h*.10)return null
 const [p,q,r,s]=corners
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
 const W=Math.round((dist(p,q)+dist(r,s))/2),H=Math.round((dist(p,s)+dist(q,r))/2)
 if(Math.min(W,H)<74||W*H>w*h*.97||n*step*step<W*H*.42)return null
 for(let i=0;i<4;i++){
  const a=corners[i],b=corners[(i+1)%4],c=corners[(i+2)%4]
  if((b[0]-a[0])*(c[1]-b[1])-(b[1]-a[1])*(c[0]-b[0])<W*H*.44)return null
 }
 const dx=q[0]-r[0],dy=q[1]-r[1],ex=s[0]-r[0],ey=s[1]-r[1]
 const mx=p[0]-q[0]+r[0]-s[0],my=p[1]-q[1]+r[1]-s[1]
 const det=dx*ey-dy*ex,g=(mx*ey-my*ex)/det,k=(dx*my-dy*mx)/det
 const out=document.createElement('canvas');out.width=W;out.height=H
 const target=out.getContext('2d'),pixels=target.createImageData(W,H)
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const u=x/W,v=y/H,den=g*u+k*v+1
  const X=Math.round((p[0]*(1-u-v)+q[0]*(1+g)*u+s[0]*(1+k)*v)/den)
  const Y=Math.round((p[1]*(1-u-v)+q[1]*(1+g)*u+s[1]*(1+k)*v)/den)
  const from=(Y*w+X)*4,to=(y*W+x)*4
  for(let j=0;j<4;j++)pixels.data[to+j]=a[from+j]
 }
 target.putImageData(pixels,0,0)
 return out
}
function rotateLabel(c,turns){
 const a=document.createElement('canvas')
 a.width=turns%2?c.height:c.width;a.height=turns%2?c.width:c.height
 const g=a.getContext('2d');g.translate(a.width/2,a.height/2);g.rotate(turns*Math.PI/2)
 g.drawImage(c,-c.width/2,-c.height/2)
 return a
}
function consensus(reads){
 const valid=reads.filter(x=>match(x)[0]!==3)
 const group=valid.filter(x=>valid.filter(y=>norm(y.batch)===norm(x.batch)).length>=2)
 if(!group.length)return {batch:'',expiry:'',alternative:true}
 const dates=group.map(x=>x.expiry).filter(Boolean)
 const expiry=dates.find(d=>dates.filter(v=>v===d).length>=2)||''
 const chosen=group.find(x=>x.method)||group[0]
 return {...chosen,expiry,alternative:chosen.alternative||(!expiry&&dates.length>0)||valid.length!==group.length,
  method:(chosen.method||'OCR')+' · '+group.length+'/'+reads.length+' frames agree'}
}
async function burst(v){
 if(busy)return
 busy=true
 const start=performance.now(),frames=[]
 try{
  for(let i=0;i<3;i++){
   if(i)await new Promise(resolve=>setTimeout(resolve,220))
   const c=document.createElement('canvas');c.width=v.videoWidth;c.height=v.videoHeight
   if(!c.width)throw Error()
   c.getContext('2d').drawImage(v,0,0)
   frames.push(c.toDataURL('image/jpeg',.96))
  }
  stopCamera();photo=frames[0]
  const reads=[]
  for(const frame of frames){
   $('guide').textContent=tr('Reading label…')+' '+(reads.length+1)+'/3'
   reads.push(await recognize(frame))
  }
  draft=consensus(reads)
  elapsed=Math.round(performance.now()-start)
  photo=frames[Math.max(0,reads.findIndex(x=>x.batch===draft.batch))]
  go(draft.batch?'confirm':'unreadable')
 }catch{stopCamera();draft={};go('unreadable')}
 finally{busy=false}
}
