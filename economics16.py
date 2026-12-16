import json,itertools
# Inputs are integers. All RM costs use whole ringgit, except fixed fees in sen.
def economics16(donors=20,gift=20,pool=200,hosting=90,fee=300,fixed=50,review=50):
    gross=donors*gift
    sponsor=min(pool,gross)
    fees=donors*((gift*fee+50)//100+fixed)
    costs=100*(hosting+review)+fees
    balance=100*(gross+sponsor)-costs
    contribution=100*gift-((gift*fee+50)//100+fixed)
    threshold=next((n for n in range(1001) if n*contribution+100*min(pool,n*gift)>=100*(hosting+review)),None)
    return dict(donorSen=100*gross,sponsorSen=100*sponsor,feeSen=fees,costSen=costs,balanceSen=balance,threshold=threshold)
cases16=[]
for args16 in itertools.product([0,1,5,20,50,1000],[1,20,37,100],[0,75,200,5000],[0,90,400],[(0,0,0),(300,50,50),(235,100,120)]):
    vector16=list(args16[:4])+list(args16[4])
    cases16.append([vector16,economics16(*vector16)])
with open('economics-fixtures.json','w') as file16: json.dump(cases16,file16,separators=(',',':'))
print('Scenario checks:',len(cases16))
print('Donors | Pool RM | Donor RM | Sponsor RM | Costs RM | Balance RM | First break-even donor count')
for donors16,pool16 in [(0,0),(5,0),(20,0),(20,200),(50,200)]:
    row16=economics16(donors16,20,pool16)
    print(donors16,pool16,*[row16[k]/100 for k in ['donorSen','sponsorSen','costSen','balanceSen']],row16['threshold'],sep=' | ')
assert economics16()['balanceSen']==43800 and economics16()['threshold']==4
assert economics16(pool=0)['threshold']==8
