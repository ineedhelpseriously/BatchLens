"""Loopback API. Never receives pack images or stock logs."""
import json, sqlite3
from pathlib import Path
from fastapi import FastAPI, Query
from fastapi.staticfiles import StaticFiles

root=Path(__file__).resolve().parent
app=FastAPI(title="BatchLens ledger",docs_url="/api/docs")
records=json.loads((root/'docs/alerts.json').read_text(encoding='utf8'))
keys=list(records[0])
def connect():
    db=sqlite3.connect(root/'alerts.db')
    db.row_factory=sqlite3.Row
    return db

with connect() as db:
    db.execute('DROP TABLE IF EXISTS alerts')
    db.execute('CREATE TABLE alerts ('+','.join(k+' TEXT' for k in keys)+')')
    db.executemany('INSERT INTO alerts VALUES (?,?,?,?,?,?,?,?)',[tuple(r[k] for k in keys) for r in records])
    db.execute('CREATE INDEX batches ON alerts(batch)')

@app.get('/alerts.json')
@app.get('/api/alerts')
def alerts(q:str=Query('',max_length=100),source:str=''):
    with connect() as db:
        return [dict(r) for r in db.execute("""SELECT * FROM alerts WHERE
        instr(upper(batch||' '||product||' '||maker),upper(?)) AND (?='' OR source=?)""",(q,source,source))]

@app.get('/api/months')
def months():
    with connect() as db:
        return [dict(r) for r in db.execute('SELECT source,count(*) AS entries FROM alerts GROUP BY source')]

app.mount('/',StaticFiles(directory=root/'docs',html=True))

if __name__=='__main__':
    import uvicorn
    uvicorn.run(app,host='127.0.0.1',port=8792)
