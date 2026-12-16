from random import Random
from statistics import mean
import json
def match15(d,cap,policy):
    if policy=='none': return 0
    if policy=='flat': return min(cap,d)
    return min(cap,min(d,40)//2+min(40,max(0,d-40))+2*max(0,d-80))
def step15(d,amount,cap,policy):
    gift=min(amount,200-(cap if policy!='none' else 0)-d)
    s=match15(d+gift,cap,policy)
    return d+gift,gift,s-match15(d,cap,policy),amount-gift,d+gift+s

vectors15=[]
for cap in (50,75,100):
    for d in range(200-cap):
        for amount in (1,2,5,20,40,79,100):
            result=step15(d,amount,cap,'tier')
            assert 0<=result[-1]<=200 and 0<=result[2]<=2*result[1]
            vectors15.append(['tier',cap,d,amount,*result])
            vectors15.append(['flat',cap,d,amount,*step15(d,amount,cap,'flat')])
with open('challenge-fixtures.json','w') as f:json.dump(vectors15,f,separators=(',',':'))
print('Quote cases',len(vectors15))
policies15=['none','flat','tier']
def replay15(seed,policy,n,cap):
    r=Random(seed)
    d=total=0
    for i in range(n):
        offer=r.choice([5,5,10,10,15,20,25])
        d,_,_,_,total=step15(d,offer,cap,policy)
        if total==200:break
    return [total,d,total-d,int(total==200),sum(total>=x for x in (40,100,200))]
results15={}
for n in [4,8,12]:
    for policy in policies15:
        metrics=[mean(col) for col in zip(*(replay15(s,policy,n,100) for s in range(60000,61000)))]
        results15[n,policy]=metrics
        print(n,policy,[round(v,4) for v in metrics])
