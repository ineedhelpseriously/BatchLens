// Camera-only five-pack run. No images are persisted. Keep retries in elapsed time.
let run=null
function field(){
 const done=run?.entries.length===5
 const finished=done?run:state.lastRun?.[state.site]
 let body=head('Five-pack camera trial')
 if(!done)body+=card('<p>Scan two listed and three unlisted packs. Start each timer at capture and stop it on confirmation. Retries count. Use only the camera during this run.</p>'+btn('startField','Begin camera trial','camera','primary')+'<a href="cards.html" target="_blank" rel="noopener">Open printable scan cards ↗</a>')
 if(finished){
  const median=finished.entries.map(x=>x.ms).sort((a,b)=>a-b)[2]
  body+=card('<h2>Median '+(median/1000).toFixed(2)+' s</h2><small>'+esc(finished.version)+' · '+finished.entries.filter(x=>x.v===3).length+' unresolved</small>'+
   finished.entries.map((x,i)=>'<div class="row"><code>'+(i+1)+' · '+esc(x.batch||'—')+'</code>'+badge(x.v)+'<small>'+(x.ms/1000).toFixed(2)+' s</small></div>').join('')+
   '<small>Includes confirmation time. Connection status is a browser hint, not proof of airplane mode.</small>'+btn('fieldExport','Export CSV','download','outline'))
 }
 return body+btn('home','Go to dashboard','house')
}
function beginField(){
 if(state.month!==2){show('Restore full ledger in Clinic simulation');return}
 run={entries:[],version:version(),start:0,tries:0}
 fieldScan()
}
function fieldScan(){
 run.start=0;run.tries=0;run.stamp=null;run.offline=true
 go('scan')
}
function fieldCapture(){
 if(!run)return
 if(!run.start){run.start=performance.now();run.stamp=new Date().toISOString()}
 run.tries++
 run.offline=run.offline&&!navigator.onLine
}
function fieldRecord(x,v){
 if(!run?.start||run.entries.length>=5)return
 run.entries.push({date:run.stamp,batch:x.batch||'',expiry:x.expiry||'',v,ms:Math.round(performance.now()-run.start),tries:run.tries,offline:run.offline&&!navigator.onLine,corrected:draft.batch!==x.batch||draft.expiry!==x.expiry})
 run.start=0
 if(run.entries.length===5){
  state.lastRun??={};state.lastRun[state.site]=run;persist()
 }
}
function fieldNext(){
 if(run.entries.length===5)return go('field')
 fieldScan()
}
function fieldDownload(){
 const report=state.lastRun[state.site]
 const lines=['date,batch,expiry,verdict,total_ms,captures,offline_hint,corrected']
 for(const x of report.entries)lines.push([x.date,x.batch,x.expiry,names[x.v],x.ms,x.tries,x.offline,x.corrected].map(s=>'"'+String(s).replaceAll('"','""').replace(/^[=+@-]/,"'$&")+'"').join(','))
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/csv'}))
 a.download='BatchLens-camera-trial.csv';a.click()
}
function fieldBanner(){
 const step=run.entries.length+(page==='result'?0:1)
 return '<div class="row"><b>Camera trial · '+step+'/5</b>'+btn('home','Exit trial','x')+'</div>'
}
