"""Compact events.json + synopses-*.json into report/report.json for the Events to Attend page (owner, 20 Nov 2026)."""
import json, glob, os, datetime
D = os.path.dirname(os.path.abspath(__file__))
ev = json.load(open(os.path.join(D, "events.json")))
syn = {}
for f in glob.glob(os.path.join(D, "synopses-*.json")):
    syn.update(json.load(open(f)))
def ed(x):
    if not x:
        return None
    return {
        "y": x.get("year"), "start": x.get("start"), "end": x.get("end"),
        "p": [[p["name"], p["priority"], p["roles"]] for p in x["partners"]],
        "a": [[a["name"], a["tier"], a["how"], a.get("country")] for a in x["accounts"]],
        "s": [{"t": s["title"], "tr": s["track"], "tp": s["topics"], "pg": s["page"],
               "sp": [[p["name"], p["title"], p["organisation"], p["role"]] for p in s["speakers"]]} for s in x["sessions"]],
    }
out = []
for e in ev:
    sc = e.get("scale")
    out.append({
        "id": e["id"], "title": e["title"], "orig": e.get("nameOriginal"), "prio": e["priority"],
        "start": e["start"], "end": e["end"], "year": e["year"], "city": e["city"], "cc": e["country"], "venue": e.get("venue"),
        "web": e["website"], "cfs": e["cfs"],
        "cad": {"v": e["cadence"]["value"], "p": e["cadence"]["proven"]} if e.get("cadence") else None,
        "scale": {"t": sc["text"], "y": sc["year"], "url": sc["url"]} if sc else None,
        "att": (sc or {}).get("attendees"),
        "agenda": "none" if e.get("programme") == "checked" else e.get("programme"),
        "n": ed(e["next"]), "l": ed(e["last"]),
        "syn": syn.get(e["id"]),
    })
os.makedirs(os.path.join(D, "report"), exist_ok=True)
json.dump({"asOf": datetime.date.today().isoformat(), "events": out}, open(os.path.join(D, "report", "report.json"), "w"), ensure_ascii=False, separators=(",", ":"))
print(len(out), "events,", sum(1 for e in out if e["syn"]), "with synopsis,", os.path.getsize(os.path.join(D, "report", "report.json")), "bytes")
