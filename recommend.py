"""PawBridge: local ranking of individually affordable open bills."""
from random import Random
from math import exp, log2, sqrt
from statistics import mean, stdev
import json

species14 = ('cat','dog','other')
types14 = ('vet','preventive','recovery','nutrition','other')
names14 = ('species preference','expense preference','species history','expense history','deadline','eligible skips','low exposure')

def eligible14(cases,gift,pool):
    return [c for c in cases if c['status']=='open' and c['gap']<=gift+min(gift,pool)]

def features14(c,p,h):
    # Integer arithmetic keeps browser ordering reproducible.
    def signal(key):
        value = c[key]
        if value == 'unknown': return (0,0)
        if p.get(key): return (10*int(value==p[key]),0)
        recent=h[-5:][::-1]
        return (0,sum(w for w,event in zip((4,3,1,1,1),recent) if event[key]==value))
    a,b=signal('species')
    x,y=signal('category')
    return [a,x,b,y,10 if c['days']<=2 else 5 if c['days']<=7 else 0,
            3*min(3,c['skips']),max(0,10-2*c['views'])]

def score14(x,w):
    return sum(u*v for u,v in zip(x,w))

def rank14(cases,gift,pool,p,h,w):
    rows=eligible14(cases,gift,pool)
    if not any(p.values()) and not h:
        rows.sort(key=lambda c:(c['days'],-c['skips'],c['views']))
    else:
        rows.sort(key=lambda c:-score14(features14(c,p,h),w))
    return [c['id'] for c in rows[:3]]

def session14(seed,mode='mixed'):
    r=Random(seed)
    gift,pool=r.randint(15,85),r.choice([0,10,30,60])
    def taste():
        return dict(species=r.choice(species14),category=r.choice(types14))
    target=taste()
    old=target if mode!='drift' else {k:r.choice([v for v in opts if v!=target[k]]) for k,opts in [('species',species14),('category',types14)]}
    p={k:v for k,v in target.items() if r.random()<0.48}
    h=[]
    for _ in range(r.randint(0,5)):
        random_taste=taste()
        h.append({k:v if r.random()<0.65 else random_taste[k] for k,v in old.items()})
    if mode in ('history','drift'): p={}; h=h or [old]
    if mode=='cold': p,h={},[]
    cases=[dict(id=str(i),status=r.choice(['open']*9+['pending','flagged','funded']),
                gap=r.randint(5,120),days=r.randint(1,14),skips=r.randint(0,3),
                views=r.randint(0,8),**taste()) for i in range(24)]
    candidates=eligible14(cases,gift,pool)
    # Independent random utilities, not browser scores. Unobserved tastes and noise.
    def utility(c):
        affinity=1.7*(c['species']==target['species'])+2.3*(c['category']==target['category'])
        return (0 if mode=='neutral' else affinity)+1.8/sqrt(c['days'])+0.16*c['skips']-0.055*c['views']+r.gauss(0,1)
    truth=sorted(candidates,key=utility,reverse=True)
    return cases,gift,pool,p,h,truth

def fit14():
    r=Random(142)
    w=[0.0]*7
    pairs=[]
    for seed in range(30000,33000):
        _,_,_,p,h,items=session14(seed)
        if len(items)<2: continue
        win=features14(items[0],p,h)
        for other in r.sample(items[1:],min(4,len(items)-1)):
            pairs.append([(a-b)/10 for a,b in zip(win,features14(other,p,h))])
    for epoch in range(5):
        r.shuffle(pairs)
        rate=0.04/(epoch+1)
        for diff in pairs:
            residual=1/(1+exp(score14(diff,w)))
            w=[u+rate*(residual*v-0.003*u) for u,v in zip(w,diff)]
    return [round(1000*u) for u in w],len(pairs)

weights14,pairs14=fit14()
print('Training pairs',pairs14,dict(zip(names14,weights14)))
with open('ranking-weights.mjs','w') as f:
    f.write('export const weights = Object.freeze('+json.dumps(weights14)+');\n')
