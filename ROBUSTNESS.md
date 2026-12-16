# Which bills appear in the first three suggestions?

## What came from historical data

The [AI Fur Good data page](https://www.kaggle.com/competitions/petfinder-ai-fur-good/data) permits the earlier [Adoption Prediction training set](https://www.kaggle.com/competitions/petfinder-adoption-prediction/data). We use the overall proportion of dogs and cats in those 14,993 profiles. [Table 2 of the published analysis](https://file.techscience.com/uploads/attached/file/20200820/20200820022255_19797.pdf#page=9) reports 8,132 dogs and 6,861 cats. These counts supply the baseline sampling probabilities. Notebook output indicates whether the attached CSV reproduced them. Only the Type column contributes to the counts. No adoption fee, adoption speed or page view is treated as a donation or care cost.

## What we tested

We froze the existing ranker and changed the generated inputs. Each scenario reuses 2,000 paired seeds with balanced dog and cat requests, 12 fictional cases, RM25 gift, RM25 sponsor capacity and history off. Each suggestion must be individually affordable. A hit means at least one of the first three matches the requested known species. Urgent means due within two days. Empty lists count as misses. All percentages below use 2,000 boards each.

| Scenario | Deadline hit | Ranker hit | Simple preference-first hit | Ranker urgent | Optional slot urgent | No fit |
|---|---:|---:|---:|---:|---:|---:|
| Historical species mix | 82.05% | 87.25% | 87.25% | 41.00% | 44.65% | 1.30% |
| RM5–250 gaps | 59.90% | 60.70% | 60.70% | 22.90% | 23.30% | 13.80% |
| 40% species masking probability | 58.75% | 68.95% | 68.95% | 42.65% | 44.65% | 1.30% |
| 10% dog probability | 60.30% | 64.05% | 64.05% | 43.90% | 44.65% | 1.30% |

In the first scenario, the ranker improves preference coverage over deadline order by 5.20 percentage points (approximate paired 95% interval 4.23 to 6.17). It sacrifices 3.65 points of urgent coverage (difference −4.47 to −2.83). Simple preference-first ties the ranker on species coverage. When dogs are scarce, coverage is 30.4% for dog requests and 97.7% for cat requests. Ranking cannot manufacture eligible bills.

The optional slot replaces one suggestion when an urgent eligible alternative is missing, protecting any sole matching species. It changes 73 baseline lists, removing one preferred option in 68. It preserves at least one match whenever present in these scenarios. It was designed after reviewing results. Its guaranteed urgent coverage reflects the rule, not a measured improvement in donor behavior. All intervals capture simulation variability only.

## Independent check of the allocation objective

For 500 fictional eight-bill problems, a separate routine enumerated all 128,000 subsets. The optimized planner always matched the best deadline score and minimum spend among score ties. It completed more urgent bills than earliest-first in 10 cases and fewer in 13, with 477 ties. Optimality for a weighted score cannot establish clinical benefit. Keep alternative plans available.

## Reproduce

Run the complete v8 notebook on CPU. Copy robustness-results.json and robustness-fixtures.json from Output beside test-robustness.mjs. Run node test-robustness.mjs. The 238 ranking examples intentionally include extra cases where lists changed. Use the full notebook for aggregate metrics. The Python excerpt robustness18.py depends on earlier notebook cells. No data download or runtime model service is needed by the web app.

Future evaluation should include voluntary usability sessions, independent workload estimates and consented pilot evidence before claims about conversion or real-world outcomes.
