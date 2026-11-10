"""Walloon decisions (deliberations.be site search, free) per track; saves each decision through sweep.sh (owner, 3 Nov 2026)."""
import urllib.request, urllib.parse, re, time, subprocess, sys
TRACKS={"frameworks-wal":["centrale d'achat drone","accord-cadre drone","centrale d'achats drones"],
 "rooftops-wal":["Citymesh","station drone","drone toiture","Safety Drone"],
 "insurance-wal":["assurance drone"],"software-wal":["logiciel drone"],
 "budgets-plans-wal":["budget drone","modification budgétaire drone","investissement drone"],
 "funding-wal":["subside drone","FEDER drone","subvention drone"]}
seen=set()
for slug,terms in TRACKS.items():
    urls=[]
    for term in terms:
        for start in range(0,400,20):
            q=f"https://www.deliberations.be/@@search?SearchableText={urllib.parse.quote(term)}&b_start:int={start}"
            try: html=urllib.request.urlopen(urllib.request.Request(q,headers={"User-Agent":"Mozilla/5.0"}),timeout=30).read().decode("utf-8","ignore")
            except Exception as e: print("err",term,e); break
            links=[l for l in re.findall(r'href="(https://www\.deliberations\.be/[^"/]+/(?:decisions|publications)/[^"/]+/[^"]+)"',html) if "@@" not in l and not l.endswith(".pdf")]
            if not links: break
            for l in links:
                if l not in seen and re.search(r"dron|citymesh",l,re.I) and not re.search(r"bambi|faon|tourisme|loisir",l,re.I): seen.add(l); urls.append(l)
            time.sleep(0.5)
    print(f"## {slug}: {len(urls)} new decisions", flush=True)
    for k in range(0,len(urls),6):
        o=subprocess.run(["./scripts/research/sweep.sh","save","be",slug,*urls[k:k+6],"--lang","fr"],capture_output=True,text=True).stdout
        for x in o.splitlines():
            if x.startswith("  ") and "filed" not in x: print("   "+x.strip()[:170], flush=True)
print("DONE")
