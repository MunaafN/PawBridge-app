from itertools import combinations
for seed in range(30):
    rows,b,choices,m = trial(seed,120)
    best = max(sum(weight(rows[i][1]) for i in ids)
               for k in range(13) for ids in combinations(range(12),k)
               if sum(rows[i][0] for i in ids)<=b)
    assert best == m[-1][0]
print("30 exhaustive checks passed")
for limit in (120,250):
    runs = [trial(seed,limit) for seed in range(1000,2000)]
    print("Max gap",limit,"| points, completions, due within 2 days completed, large bills completed, RM committed")
    for j,name in enumerate(["Smallest","Earliest","Ratio","PawBridge"]):
        print(name, [round(mean(col),3) for col in zip(*(run[3][j] for run in runs))])
    print("Strict wins over ratio",sum(m[3][0]>m[2][0] for _,_,_,m in runs))
    print("Example with fewer urgent closures than earliest-first")
    print(next((x for x in runs if x[3][3][2]<x[3][1][2]),None))
with open("fixtures.json","w") as f:
    json.dump([dict(rows=a,budget=b,expected=c[-1]) for a,b,c,_ in runs[:100]],f)
