# Merges the champion check results (champ-audit-*.out.json in REPORT_WORK) into docs/research/europe-report/champ-check.json.
# A later check of the same person replaces the earlier one.
import glob, json, os
W = os.environ.get("REPORT_WORK", os.path.join(os.environ.get("TMPDIR", "/tmp"), "secura-report-eu"))
OUT = os.path.join(os.path.dirname(__file__), "..", "..", "..", "docs", "research", "europe-report", "champ-check.json")
cur = {c["person_id"]: c for c in (json.load(open(OUT)) if os.path.exists(OUT) else []) if c.get("person_id")}
for f in sorted(glob.glob(os.path.join(W, "champ-audit-*.out.json"))):
    for c in json.load(open(f)):
        if c.get("person_id"):
            cur[c["person_id"]] = c
json.dump(sorted(cur.values(), key=lambda c: (c.get("cc") or "", c.get("agency") or "", c.get("name") or "")), open(OUT, "w"), ensure_ascii=False, indent=1)
print(len(cur), "people checked")
