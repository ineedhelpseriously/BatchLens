from pathlib import Path
import json, re, urllib.request, urllib.parse, pymupdf
base='https://cdsco.gov.in/opencms/resources/UploadCDSCOWeb/2018/UploadAlertsFiles/'
sources={'May 2024 NSQ':'NSQ may-2024 CDSCO Labs.pdf','Jun 2024 NSQ':'NSQ ALERT FOR THE MONTH OF JUNE-2024.pdf','Jul 2024 NSQ':'NSQ ALERT FOR THE MONTH OF JUly-2024.pdf','Aug 2024 bulletin':'List of Drugs  declared as spurious.pdf','Jun 2025 NSQ':'CDSCO NSQ june25.pdf'}
def pages():
    Path('cache').mkdir(exist_ok=True)
    for name,file in sources.items():
        url=base+urllib.parse.quote(file)
        path=Path('cache',name+'.pdf')
        if not path.exists(): urllib.request.urlretrieve(url,path)
        for page in pymupdf.open(path):
            for table in page.find_tables().tables:
                yield name,url,page.number+1,table.extract()

def extract():
    records=[]
    for name,url,page,table in pages():
        # Rejoin fragmented cells before deciding whether to retain a row.
        grouped=[]
        for cells in table:
            if len(cells)<7: continue
            cells=[c or '' for c in cells]
            if not cells[0] and not cells[2] and grouped:
                grouped[-1]=[a+' '+b for a,b in zip(grouped[-1],cells)]
            else:
                grouped.append(cells)
        for row in grouped:
            if len(row)<7: continue
            no,product,batch,mfg,expiry,maker,reason,*extra=[' '.join((s or '').split()) for s in row]
            if no.startswith('(') and product:
                no=no[1:].strip()
                product=product.replace('Ursocol 300 ','Ursocol 300 (').replace('Ursodeoxych olic','Ursodeoxycholic')
            if batch.startswith('t ') and 'Hydrochloro hiazide' in product:
                batch=batch[2:]
                product=product.replace('Hydrochloro hiazide','Hydrochlorothiazide')
            if not no and records and records[-1]['source']==name and not batch and page==records[-1]["page"]+1:
                for key,value in zip(['product','maker','reason'],[product,maker,reason]):
                    if value: records[-1][key]+=' '+value
                continue
            batch=''.join(batch.split())
            if name=='Jun 2025 NSQ' and batch.startswith('B.no:'):
                for code in batch[5:].split(','):
                    if re.fullmatch(r'[A-Za-z0-9./-]{4,30}',code):
                        records.append(dict(source=name,url=url,page=page,batch=code,product=product,expiry=expiry,maker=maker,reason=reason))
                continue
            if not re.fullmatch(r'\d+\.?',no) or not re.fullmatch(r'[A-Za-z0-9./-]{4,30}',batch) or not product: continue
            records.append(dict(source=name,url=url,page=page,batch=batch,product=product,expiry=expiry,maker=maker,reason=reason))
    return records

if __name__=='__main__':
    import sqlite3
    rows=extract()
    with sqlite3.connect('alerts.db') as db:
        db.execute('DROP TABLE IF EXISTS alerts')
        db.execute('CREATE TABLE alerts ('+','.join(k+' TEXT' for k in rows[0])+')')
        db.executemany('INSERT INTO alerts VALUES (?,?,?,?,?,?,?,?)',[tuple(r.values()) for r in rows])
        db.execute('CREATE INDEX batches ON alerts(batch)')
    Path('docs/alerts.json').write_text(json.dumps(rows,indent=1),encoding='utf8')


