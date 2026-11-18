# Writes the events table of docs/research/partners/milestone-events.md from milestone-events.json,
# between the markers <!-- table --> and <!-- /table -->. Run: python3 -I <this file>
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
J = os.path.join(HERE, "..", "..", "partners", "milestone-events.json")
M = os.path.join(HERE, "..", "..", "partners", "milestone-events.md")
d = json.load(open(J, encoding="utf8"))
def clean(s): return s.replace("–", "-").replace("—", "-").replace("|", "/").replace("\n", " ")
rows = ["| Event (page words) | Edition | City, country | Role | Booth | Milestone people named | Status | Page |", "| --- | --- | --- | --- | --- | --- | --- | --- |"]
for e in sorted(d["events"], key=lambda e: (e["year"], e["start"] or f'{e["year"]}-99', e["name"])):
    when = str(e["year"]) + (f' ({e["start"]}' + (f' to {e["end"]}' if e["end"] and e["end"] != e["start"] else "") + ")" if e["start"] else "")
    place = ", ".join(x for x in (e["city"], e["country"]) if x)
    ppl = "; ".join(f'{p["fullName"]}' + (f' ({p["title"]})' if p["title"] else "") + f', {p["role"]}' for p in e["people"]) or "none named"
    rows.append(f'| {clean(e["name"])} | {when} | {clean(place)} | {clean(e["role"])} | {clean(e["booth"]) or "-"} | {clean(ppl)} | {e["status"]} | `{e["item"][:8]}` |')
md = open(M, encoding="utf8").read()
md = re.sub(r"<!-- table -->.*<!-- /table -->", "<!-- table -->\n" + "\n".join(rows) + "\n<!-- /table -->", md, flags=re.S)
open(M, "w", encoding="utf8").write(md)
print(len(rows) - 2, "rows")
