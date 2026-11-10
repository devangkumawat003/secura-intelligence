"""Second read: copy the one-page reader results out of a Workflow run's journal into <work>/results/<name>.jsonl.
Read-only on the journal. Usage: python3 -I scripts/research/reread-collect.py <journal.jsonl> <work dir> <name>
(owner, 4 Nov 2026; plan ~/.claude/plans/okay-so-all-the-wobbly-pancake.md)"""
import json, os, sys

journal, work, name = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(os.path.join(work, "results"), exist_ok=True)
rows = {}
for line in open(journal, encoding="utf8"):
    e = json.loads(line)
    r = e.get("result")
    if e.get("type") == "result" and isinstance(r, dict) and r.get("page_id"):
        rows[r["page_id"]] = r
with open(os.path.join(work, "results", f"{name}.jsonl"), "w", encoding="utf8") as f:
    for r in rows.values():
        f.write(json.dumps(r, ensure_ascii=False) + "\n")
print(f"{len(rows)} page results -> results/{name}.jsonl")
