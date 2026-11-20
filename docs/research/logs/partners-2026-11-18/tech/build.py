# Build the tech partners' loader files (partner events research, 18 Nov 2026). Ids are prefixes; the loader resolves them.
import json, os, sys
OUT = "docs/research/partners"
def ev(key, item, name, year, role, words, booth="", start="", end="", city="", country="", people=None, status="announced", **kw):
    e = {"key": key, "item": item, "name": name, "year": year, "start": start, "end": end, "city": city, "country": country, "role": role, "words": words, "booth": booth, "people": people or [], "status": status}
    e.update(kw); return e
def pp(fullName, title, titleWords, role, topic="", item=None):
    p = {"fullName": fullName, "title": title, "titleWords": titleWords, "role": role, "topic": topic}
    if item: p["item"] = item
    return p
FILES = {}
exec(open(os.path.join(os.path.dirname(__file__), "events_data.py")).read())
for slug, (partner, events) in FILES.items():
    if only := sys.argv[1:]:
        if slug not in only: continue
    with open(f"{OUT}/{slug}-events.json", "w") as f:
        json.dump({"partner": partner, "made": "2026-11-18", "events": events}, f, indent=2, ensure_ascii=False)
    print(slug, len(events))
