import json, re, random, unicodedata
from collections import Counter
def key17(s):
    return re.sub(r'[\s._/\-]+','',unicodedata.normalize('NFKC',s).lower())
def compare17(a,b):
    x,y=key17(a['invoice']),key17(b['invoice'])
    if not x or not y: return 'incomplete'
    if x==y: return 'same-key'
    if min(len(x),len(y))<6 or abs(len(x)-len(y))>1: return 'clear'
    if not all(key17(a[k]) and key17(a[k])==key17(b[k]) for k in ['pet','shelter','category']): return 'clear'
    if len(x)==len(y):
        near=sum(i!=j for i,j in zip(x,y))==1
    else:
        if len(x)<len(y): x,y=y,x
        near=any(x[:i]+x[i+1:]==y for i in range(len(x)))
    return 'one-edit' if near else 'clear'

def experiment17(seed,positives):
    rng=random.Random(seed)
    rows=[dict(invoice=f'VET-{seed}-{j:04}',pet=f'Pet {j}',shelter=f'Site {j%5}',category='care') for j in range(40)]
    tally={m:Counter() for m in ('literal','normalized','assisted')}
    fixtures=[]
    for i in range(1000):
        truth=i<positives
        b=rng.choice(rows)
        a=b.copy()
        x=b['invoice']
        p=rng.random()
        if truth:
            if p<.25: pass
            elif p<.55: a['invoice']=x.lower().replace('-',' / ')
            elif p<.80: a['invoice']=x+'A'
            elif p<.90: a['invoice']='X'+x[1:]
            else: a['invoice']=x+'AB'
        else:
            if p<.005: a.update(invoice=x.replace('-','.'),shelter='Independent clinic',pet='Other')
            elif p<.015: a['invoice']=x+'B'
            else: a.update(invoice=f'NEW-{seed}-{i:04}',pet=f'Other {i}')
        flags=[compare17(a,z) for z in rows]
        one=compare17(a,b)
        fixtures.append([a,b,one])
        found=[any(z['invoice']==a['invoice'] for z in rows),'same-key' in flags,any(v in ('same-key','one-edit') for v in flags)]
        for method,hit in zip(tally,found):
            tally[method][('T' if hit==truth else 'F')+('P' if hit else 'N')]+=1
    return tally,fixtures

vectors17=[]
metrics17={}
for seed17,npos17 in [(1701,50),(1702,10)]:
    tally17,v17=experiment17(seed17,npos17)
    vectors17+=v17
    print(f'{npos17} planted repeats / 1,000 incoming records')
    print('Method | TP FP FN TN | precision recall | candidates')
    for name17,c17 in tally17.items():
        tp17,fp17,fn17,tn17=[c17[k] for k in ['TP','FP','FN','TN']]
        assert tp17+fp17+fn17+tn17==1000
        metrics17[seed17,name17]=(tp17,fp17,fn17,tn17)
        print(name17,tp17,fp17,fn17,tn17,f'{tp17/(tp17+fp17):.1%}',f'{tp17/npos17:.1%}',tp17+fp17)
with open('review-fixtures.json','w') as out17:
    json.dump(vectors17,out17,separators=(',',':'))
