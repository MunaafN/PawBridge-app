from random import Random
from statistics import mean
import json

def plan(rows, budget):
    # Each row is (gap in whole RM, remaining days). One bill per case.
    states = {0: (0, [])}
    for i,(gap, days) in enumerate(rows):
        for spent,(points,ids) in list(states.items()):
            cost = spent + gap
            score = points + weight(days)
            if cost <= budget and (cost not in states or states[cost][0] < score):
                states[cost] = (score, ids+[i])
    spent = max(states, key=lambda s:(states[s][0], -s))
    return states[spent][1]

def weight(days):
    return 4 if days <= 2 else 2 if days <= 7 else 1

def greedy(rows, budget, key):
    ids = []
    for i in sorted(range(len(rows)),key=lambda i:key(*rows[i])):
        if rows[i][0] <= budget:
            ids.append(i)
            budget -= rows[i][0]
    return ids

def metrics(rows,ids):
    return [sum(weight(rows[i][1]) for i in ids),len(ids),
            sum(rows[i][1]<=2 for i in ids),sum(rows[i][0]>=80 for i in ids),
            sum(rows[i][0] for i in ids)]

def trial(seed, limit):
    r = Random(seed)
    rows = [(r.randint(5,limit),r.randint(1,14)) for _ in range(12)]
    budget = r.randint(20,150)
    choices = [greedy(rows,budget,lambda g,d:g),greedy(rows,budget,lambda g,d:d),
               greedy(rows,budget,lambda g,d:g/weight(d)), plan(rows,budget)]
    return rows,budget,choices,[metrics(rows,x) for x in choices]
