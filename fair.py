"""PawBridge Fair Funding. Whole RM, stable ordering, no dependencies."""
def fair_quote(rows, gift, pool, skips=None, *, size_bonus=1, history_cap=3):
    skips = [0]*len(rows) if skips is None else skips
    def valid(x,lo,hi):
        return type(x) is int and lo <= x <= hi
    if not (valid(gift,1,1000) and valid(pool,0,1000) and
            len(rows)==len(skips)<=100 and all(valid(k,0,100) for k in skips)):
        raise ValueError('Invalid gift, balance or skip counts')
    budget = gift+min(gift,pool)
    # For each exact spend keep the best (urgent count, adjusted points).
    dp = {0: ((0,0), [])}
    for i,(gap,d) in enumerate(rows):
        if not valid(gap,1,100000) or not valid(d,1,365):
            raise ValueError('Invalid row')
        points = (4 if d<=2 else 2 if d<=7 else 1) + min(history_cap,skips[i]) + size_bonus*(gap>=80)
        for old,((urgent,score),ids) in list(dp.items()):
            cost = old+gap
            value = (urgent+int(d<=2),score+points)
            if cost<=budget and (cost not in dp or value>dp[cost][0]):
                dp[cost]=(value,ids+[i])
    total=max(dp,key=lambda c:(dp[c][0],c))
    match=min(pool,total//2)
    return dict(ids=dp[total][1],total=total,match=match,donor=total-match,unused=gift-total+match)

def next_skips(rows, skips, gift, pool, selected, restricted=False):
    # Null entries are closed. Persist remaining counts by immutable case ID.
    budget=gift+min(gift,pool)
    return [None if i in selected else min(3,k+int(bool(selected) and not restricted and rows[i][0]<=budget))
            for i,k in enumerate(skips)]
