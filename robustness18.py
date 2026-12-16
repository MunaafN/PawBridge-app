# Run after the Version 7 cells. No network access required.
import csv, json, random, math, statistics, os
from collections import Counter
from pathlib import Path
def source18(base):
    # Limit reads to the selected public competition's adoption table.
    expected={1:8132,2:6861}
    for root,dirs,files in os.walk(base):
        dirs[:]=sorted(d for d in dirs if not any(x in d.lower() for x in ['images','metadata','sentiment','pawpularity']))
        if 'train.csv' not in files or 'petfinder-adoption-prediction' not in root.lower(): continue
        counts=Counter()
        with open(Path(root)/'train.csv',encoding='utf-8-sig',newline='') as f:
            data=csv.DictReader(f)
            if not {'Type','PetID','AdoptionSpeed'}.issubset(data.fieldnames or []): continue
            for row in data: counts[int(row['Type'])]+=1
        if dict(counts)!=expected: raise ValueError('Unexpected adoption table. Check source and counts before reporting.')
        return 'Verified from attached adoption train.csv',dict(counts)
    return 'Published Table 2 counts only (CSV not verified)',expected
source_label18,counts18=source18('/kaggle/input')
print(source_label18,counts18)
def interval18(values):
    m=statistics.mean(values)
    e=1.96*statistics.stdev(values)/math.sqrt(len(values))
    return [round(100*x,2) for x in (m,m-e,m+e)]
def board18(seed,share,limit,missing):
    rng=random.Random(seed)
    prefer='dog' if seed%2==0 else 'cat'
    rows=[]
    for j in range(12):
        species='dog' if rng.random()<share else 'cat'
        # Draw in a fixed order for matched comparisons, even when masking is off.
        mask=rng.random()<missing
        rows.append(dict(id=str(j),species='unknown' if mask else species,
            category=rng.choice(types14),days=rng.randint(1,14),
            gap=5+int(rng.random()*(limit-4)),skips=rng.randrange(4),views=rng.randrange(9),
            status='open' if rng.random()<0.8 else 'pending'))
    return rows,prefer
def simulate18(share,limit,missing):
    removedPreferred=0; protected=[]; changed=0; matched=[]; urgent=[]; simple=[]; nofit=0; possible=0; groups={'dog':[0,0],'cat':[0,0]}
    examples=[]
    extra18=0
    for seed in range(81000,83000):
        cases,pref=board18(seed,share,limit,missing)
        valid=eligible14(cases,25,25)
        nofit+=int(not valid)
        possible+=int(any(x['species']==pref for x in valid))
        key=lambda x:(x['days'],-x['skips'],x['views'])
        deadline=sorted(valid,key=key)[:3]
        explicit=sorted(valid,key=lambda x:(x['species']!=pref,*key(x)))[:3]
        ids=rank14(cases,25,25,{'species':pref},[],weights14)
        ranked=[cases[int(i)] for i in ids]
        assert all(v in valid for v in ranked)
        adjusted=ranked.copy()
        if deadline and deadline[0]['days']<=2 and not any(c['days']<=2 for c in ranked):
            assert len(ranked)==3
            matches=sum(x['species']==pref for x in ranked)
            replace=max(i for i,c in enumerate(ranked) if matches!=1 or c['species']!=pref)
            removedPreferred+=int(adjusted[replace]["species"]==pref and deadline[0]["species"]!=pref)
            adjusted[replace]=deadline[0]
            changed+=1
        if seed<81050 or (adjusted!=ranked and extra18<10):
            if seed>=81050: extra18+=1
            examples.append(dict(cases=cases,preference=pref,ids=ids,adjusted=[x['id'] for x in adjusted]))
        hit=lambda rows:int(any(x['species']==pref for x in rows))
        early=lambda rows:int(any(x['days']<=2 for x in rows))
        assert hit(adjusted)>=hit(ranked) and early(adjusted)==early(deadline)
        protected.append((hit(adjusted),early(adjusted)))
        matched.append((hit(ranked),hit(deadline)))
        urgent.append((early(ranked),early(deadline)))
        simple.append((hit(explicit),early(explicit)))
        groups[pref][0]+=hit(ranked);groups[pref][1]+=1
    def pct(v): return round(100*v/2000,2)
    def report(rows):
        return dict(ranker=pct(sum(x for x,y in rows)),deadline=pct(sum(y for x,y in rows)),
                    differencePP=interval18([x-y for x,y in rows]))
    return dict(lostPreferredOption=removedPreferred,urgentSlotChanges=changed,slotPreference=pct(sum(x for x,y in protected)),slotUrgent=pct(sum(y for x,y in protected)),sessions=2000,noFit=pct(nofit),preferenceAvailable=pct(possible),
        preference=report(matched),urgent=report(urgent),
        explicitPreference=pct(sum(x for x,y in simple)),explicitUrgent=pct(sum(y for x,y in simple)),
        byPreference={k:round(100*x/n,2) for k,(x,n) in groups.items()}),examples
mix18=counts18[1]/sum(counts18.values())
scenarios18={'Historical species mix':(mix18,120,0),'Higher costs':(mix18,250,0),
             'Missing species':(mix18,120,0.4),'Few dogs':(.10,120,0)}
results18={};fixtures18=[]
for label18,params18 in scenarios18.items():
    result18,examples18=simulate18(*params18)
    results18[label18]=result18; fixtures18.extend(examples18)
    print(label18,json.dumps(result18))

def exhaustive18():
    examples=[]; wins=ties=losses=0; changes=[]
    for seed in range(91000,91500):
        r=random.Random(seed)
        rows=[[r.choice([1,19,20,21,35,40,41,80,120,250]),r.choice([1,2,3,7,8,365])] for _ in range(8)]
        gift=r.randint(1,100);pool=r.choice([0,10,25,100]);budget=gift+min(gift,pool)
        # Independent enumeration, no planner functions used to score subsets.
        def objective(ids):
            cost=sum(rows[i][0] for i in ids)
            return (sum(4 if rows[i][1]<3 else 2 if rows[i][1]<8 else 1 for i in ids),-cost) if cost<=budget else (-1,0)
        best=max(objective([i for i in range(8) if mask&(1<<i)]) for mask in range(256))
        ids=plan(rows,budget)
        assert len(set(ids))==len(ids) and objective(ids)==best
        earliest_ids=greedy(rows,budget,lambda gap,days:days)
        change=sum(rows[i][1]<=2 for i in ids)-sum(rows[i][1]<=2 for i in earliest_ids)
        wins+=change>0;ties+=change==0;losses+=change<0;changes.append(change)
        examples.append(dict(rows=rows,gift=gift,pool=pool,points=best[0],spend=-best[1]))
    return examples,dict(checked=len(examples),subsets=256*len(examples),moreUrgent=wins,sameUrgent=ties,fewerUrgent=losses)
plans18,oracle18=exhaustive18()
print('Allocation checks',oracle18)
report18=dict(dogs=counts18[1],cats=counts18[2],scenarios=results18,allocation=oracle18)
with open('robustness-results.json','w') as f: json.dump(report18,f,indent=2)
with open('robustness-fixtures.json','w') as f: json.dump(dict(ranking=fixtures18,allocation=plans18),f,separators=(',',':'))
