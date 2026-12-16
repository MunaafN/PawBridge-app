def metrics14(order,truth):
    # Best two latent alternatives have relevance grades 2 and 1.
    rel={truth[0]['id']:2,truth[1]['id']:1}
    hits=sum(i in rel for i in order)
    ndcg=sum((2**rel.get(i,0)-1)/log2(j+2) for j,i in enumerate(order))/(3+1/log2(3))
    return [hits/3,hits/2,ndcg]
def interval14(x):
    m=mean(x); e=1.96*stdev(x)/sqrt(len(x))
    return [round(a,4) for a in (m,m-e,m+e)]
def assess14(mode):
    results={k:[] for k in ['Stable','Deadline','Explicit + deadline','Ranker','Opt-in']}
    for seed in range(41000,42000):
        cases,gift,pool,p,h,truth=session14(seed,mode)
        if len(truth)<4: continue
        rows=eligible14(cases,gift,pool)
        def top(key):
            return [c['id'] for c in sorted(rows,key=key)[:3]]
        deadline=top(lambda c:(c['days'],-c['skips'],c['views']))
        explicit=top(lambda c:(-sum(c[k]==v for k,v in p.items()),c['days'],-c['skips'],c['views']))
        rank=rank14(cases,gift,pool,p,h,weights14)
        # Default history is disabled. If enabled, history still respects explicit choices.
        default=rank14(cases,gift,pool,p,[],weights14)
        for key,ids in zip(results,[[c['id'] for c in rows[:3]],deadline,explicit,default,rank]):
            results[key].append(metrics14(ids,truth))
    print(mode,len(results['Stable']),'eligible sessions of 1000')
    for k,v in results.items():print(k,[round(mean(col),4) for col in zip(*v)])
    for left,right in [('Opt-in','Deadline'),('Opt-in','Explicit + deadline'),('Opt-in','Ranker')]:
        print(left,'minus',right,interval14([x[2]-y[2] for x,y in zip(results[left],results[right])]))
    return results
experiments14={m:assess14(m) for m in ['mixed','cold','history','drift','neutral']}
vectors14=[]
for seed in range(51000,51500):
    cases,gift,pool,p,h,_=session14(seed,['mixed','cold','history','drift','neutral'][seed%5])
    vectors14.append(dict(cases=cases,gift=gift,pool=pool,p=p,h=h,expected=rank14(cases,gift,pool,p,h,weights14)))
with open('ranking-fixtures.json','w') as f: json.dump(vectors14,f,separators=(',',':'))
