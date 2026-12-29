"""Frozen May extraction audit against independent source columns."""
import ledger, collections
ledger.sources={'May 2024':'NSQ may-2024 CDSCO Labs.pdf'}
rows=ledger.extract()
pdf=ledger.pymupdf.open('cache/May 2024.pdf')
gold=[]
for p in pdf:
    buf=''
    for x,y,_,__,word,*rest in p.get_text('words'):
        if 88<=x<110 and word.rstrip('.').isdigit(): buf=''
        if 222<=x<278: buf+=word
        if 350<=x<420 and word[:1].isdigit(): gold.append((buf,word))
assert len(gold)==39
for k in (0,1):
    got=collections.Counter((r['batch'],r['expiry'])[:k+1] for r in rows)
    expected=collections.Counter(r[:k+1] for r in gold)
    print('Batch + expiry' if k else 'Batch',sum((got & expected).values()),'of',len(gold),'extracted rows',len(rows))

ledger.sources={'April 2024':'SPURIOUS ALERTaprl24.pdf'}
reference={'E16DV23001':'Sep.2026','18230073':'Jan.26','FHA0966':'Nov. 2026','GKE0938A':'May. 2025','BHCJ-009':'Oct. 2024'}
held={r['batch']:r['expiry'] for r in ledger.extract()}
print('April held-out pairs',sum(held.get(k)==v for k,v in reference.items()),'of 5',held)
