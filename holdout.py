"""Fresh synthetic labels, generated after freezing scanner 8954b48.
Run from repo root with Pillow and Windows Arial / Consolas installed.
"""
from pathlib import Path
import random, re, json
from PIL import Image,ImageDraw,ImageFont,ImageFilter
root=Path('holdout')
root.mkdir(exist_ok=True)
rng=random.Random(80723)
normalize=lambda s:re.sub('[^A-Z0-9]','',s.upper())
data=json.loads(Path('docs/alerts.json').read_bytes())
known={normalize(x['batch']) for x in data}
prior={normalize(x['batch']) for x in json.loads(Path('synthetic/manifest.json').read_bytes())}
pool=[x for x in data if x['source']=='Jun 2025 NSQ' and normalize(x['batch']) not in prior and re.fullmatch(r'\d\d/\d{4}',x['expiry'])]
rng.shuffle(pool)
seen=set(prior)
cases=[]
for i in range(150):
    kind=['clean','glare','blur','dots','perspective'][i//30]
    row=pool[i//30*10+i%10]
    listed=i%30<10
    hard=i%30==10
    code=row['batch']
    if hard:
        code=next(code[:-1]+s for s in '6740382915' if normalize(code[:-1]+s) not in known|seen)
    elif not listed:
        while True:
            code=''.join(rng.choices('ABCDEFGHJKLMNPRSTUVW',k=rng.choice([1,2,3])))+str(rng.randint(10000,999999))
            if normalize(code) not in known|seen:break
    assert normalize(code) not in seen and (normalize(code) in known)==listed
    seen.add(normalize(code))
    date=row['expiry']
    img=Image.new('RGB',(860,305),rng.choice(['#ecefe9','#f6f6f1','#e2ebf2']))
    d=ImageDraw.Draw(img)
    d.text((28,15),'SYNTHETIC  /  DEMO PACK',font=ImageFont.truetype('arial.ttf',23),fill='#437672')
    face=ImageFont.truetype('consolab.ttf' if kind=='dots' else rng.choice(['arialbd.ttf','consolab.ttf']),rng.choice([45,48,51]))
    for j,line in enumerate([rng.choice(['BATCH NO. ','LOT ','Batch: '])+code,'EXP. DATE '+date]):
        d.text((rng.randrange(33,66),85+j*95),line,font=face,fill='#152538')
    if kind=='glare':
        layer=Image.new('RGBA',img.size,(0,0,0,0))
        x=rng.randint(245,410)
        for y in range(305):
            for k in range(-72,73): layer.putpixel((x+k+y//3,y),(255,255,255,int(235*(1-abs(k)/72))))
        img=Image.alpha_composite(img.convert('RGBA'),layer).convert('RGB')
    if kind=='blur':img=img.filter(ImageFilter.GaussianBlur(rng.uniform(1.3,2.45)))
    if kind=='dots':
        for x in range(0,860,4):d.line((x,60,x,304),fill='#e5e9e5',width=1)
        for y in range(60,305,4):d.line((0,y,859,y),fill='#e5e9e5',width=1)
    if kind=='perspective':
        img=img.transform((1100,550),Image.Transform.PERSPECTIVE,(1.04,-.18,-88,.035,1.15,-147,.00009,-.00012,1)[:8],Image.Resampling.BICUBIC,fillcolor='#233543')
    path=root/f'{i:03}.jpg'
    img.save(path,quality=rng.randint(83,94))
    cases.append(dict(file=path.as_posix(),batch=code,listed=listed,hard=hard,expiry=date,kind=kind))
(root/'manifest.json').write_text(json.dumps(cases,indent=1))
