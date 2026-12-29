// Compare calendar dates in the device's local time zone.
function parseExpiry(input){
 const s=String(input||'').trim().toUpperCase().replace(/[.,\s/-]+/g,'/').replace(/\/$/,'')
 if(/^\d+$/.test(s)&&![4,6].includes(s.length))return null
 const months='JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'.split(' ')
 const m=s.match(/^(?:(\d{1,2})\/(?=[^/]+\/))?(\d{1,2}|[A-Z]{3,9})\/?(\d{4}|\d{2})$/)
 const iso=s.match(/^(\d{4})\/(\d{1,2})(?:\/(\d{1,2}))?$/)
 if(!m&&!iso)return null
 const year=iso?+iso[1]:m[3].length===2?2000+Number(m[3]):+m[3]
 const month=iso?+iso[2]:+m[2]||months.indexOf(m[2].slice(0,3))+1
 if(!iso&&/^[A-Z]/.test(m[2])&&!/^(JAN(UARY)?|FEB(RUARY)?|MAR(CH)?|APR(IL)?|MAY|JUN(E)?|JUL(Y)?|AUG(UST)?|SEP(T|TEMBER)?|OCT(OBER)?|NOV(EMBER)?|DEC(EMBER)?)$/.test(m[2]))return null
 const explicit=iso?iso[3]:m[1]
 if(year<1900||year>2199||month<1||month>12)return null
 const last=new Date(year,month,0).getDate(),day=explicit?+explicit:last
 if(day<1||day>last)return null
 return {year,month,day,explicit:!!explicit,date:new Date(year,month-1,day)}
}
function dateMatch(a,b){
 const x=parseExpiry(a),y=parseExpiry(b)
 return x&&y&&x.year===y.year&&x.month===y.month&&(!x.explicit||!y.explicit||x.day===y.day)
}
function expiryInfo(raw,now=new Date()){
 const d=parseExpiry(raw),today=new Date(now.getFullYear(),now.getMonth(),now.getDate())
 const fmt=x=>x.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})
 const expired=d&&d.date<today
 const label=!d?(raw?'Invalid expiry':'Expiry not read'):expired?'Expired':+d.date===+today?'Expires today':d.date.getMonth()===today.getMonth()&&d.year===today.getFullYear()?'Expires this month':'Expiry date ahead'
 const detail=d?'EXP '+fmt(d.date)+(d.explicit?'':' (month end)'):'Check the printed EXP date. Use MM/YYYY or DD/MM/YYYY.'
 return {label,detail,today:fmt(today),tone:expired?0:label==='Expiry date ahead'?2:1}
}
function expiryCard(raw){
 const e=expiryInfo(raw)
 return `<div class="notice v${e.tone}"><b>${e.label}</b><br>${e.detail}<br>Today · ${e.today}${e.tone===0?'<br>Verify the pack with a pharmacist.':''}</div>`
}
function readLabel(text){
 const s=text.toUpperCase()
 const batch=s.match(/\b(?:BATCH|LOT|B[. ]*NO|B[. ]*N\b)(?:[ .]*NO\b)?[ .:#\-]*(?:\n)?[ \t]*([A-Z0-9][A-Z0-9./-]{2,29})/)?.[1]?.replace(/[./-]+$/,'')||''
 const hit=s.match(/\bEXP(?:IRY|IRES|IRATION)?\b[ .:#-]*(?:DA[TLI]E[ .:#-]*)?(?:\n)?[ \t]*(\d{4}[./-]\d{1,2}(?:[./-]\d{1,2})?|(?:\d{1,2}[ ./-]+)?(?:\d{1,2}|JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)[ ./-]*(?:\d{4}|\d{2}))(?!\d)/)
 const d=parseExpiry(hit?.[1])
 const pad=n=>String(n).padStart(2,'0')
 return {batch,expiry:d?(d.explicit?pad(d.day)+'/':'')+pad(d.month)+'/'+d.year:'',product:'',maker:''}
}
