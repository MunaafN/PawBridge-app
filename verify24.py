"""Re-run the trusted project notebook in a temporary directory and verify UI benchmarks."""
import json, os, subprocess, sys, tempfile
from pathlib import Path

root = Path(__file__).resolve().parent
source = json.loads((root / "PawBridge.ipynb").read_text(encoding="utf8"))
code = "\n\n".join("".join(c["source"]) for c in source["cells"] if c["cell_type"] == "code")
with tempfile.TemporaryDirectory() as folder:
    Path(folder, "run.py").write_text(code, encoding="utf8")
    out = subprocess.check_output([sys.executable, "run.py"], cwd=folder, encoding="utf8",
                                  env=dict(os.environ, MPLBACKEND="Agg", PYTHONUTF8="1")).splitlines()
    for name in ("ranking-weights.mjs", "robustness-results.json"):
        if Path(folder,name).read_text(encoding="utf8") != (root/name).read_text(encoding="utf8"):
            raise SystemExit("Mismatch in " + name)

def rows(prefix, count):
    start = next(i for i, line in enumerate(out) if line.startswith(prefix))
    return [json.loads(line[line.index("["):]) for line in out[start:start+count]]

fair = rows("optimized [", 5)
mixed = rows("Stable [", 5)
shift = []
for key in ["cold", "history", "drift", "neutral"]:
    i = next(i for i, line in enumerate(out) if line.startswith(key+" ") and "eligible sessions" in line)
    shift.append([json.loads(out[i+j][out[i+j].index("["):])[2] for j in (2,4,5)])
invoice = []
for line in out:
    if line.startswith(("literal ", "normalized ", "assisted ")):
        rule,tp,fp,fn,tn,precision,recall,total = line.split()
        invoice.append([str(int(tp)+int(fn)), "Exact" if rule=="literal" else rule.title(), tp,fp,fn,
                        precision.replace(".0%", "%"),recall.replace(".0%", "%")])
if len(invoice)!=6:
    raise SystemExit("Expected six invoice benchmark rows")
data = dict(fair=fair, mixed=mixed, shift=shift, invoice=invoice)
target = root / "web/src/benchmarks24.json"
if sys.argv[1:] == ["--generate"]:
    target.write_text(json.dumps(data,indent=2)+"\n",encoding="utf8")
if data != json.loads(target.read_text(encoding="utf8")):
    raise SystemExit("Benchmark mismatch. Review changes before regenerating.")
print("PASS: notebook matches Fair Funding, mixed ranking, preference shifts, invoice rows, model weights and robustness results.")
