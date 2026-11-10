import sys, time, subprocess, re, json, html
# usage: uid.py queries.txt out.jsonl   (one organisation name per line)
S = sys.argv[0].rsplit('/',1)[0]
out = open(sys.argv[2], 'a')
for q in [l.strip() for l in open(sys.argv[1]) if l.strip()]:
    for attempt in range(3):
        r = subprocess.run([S+'/uid.sh', html.escape(q)], capture_output=True, text=True).stdout
        if 'Fault' in r and 'Request_limit' in r or (not r):
            time.sleep(30); continue
        break
    items = re.findall(r'<uidEntitySearchResultItem.*?</uidEntitySearchResultItem>', r, re.S)
    res = []
    for it in items:
        g = lambda t: (re.search(r'<%s[^>]*>(.*?)</%s>'%(t,t), it, re.S) or [None,None])[1]
        res.append(dict(uid='CHE-'+(re.search(r'<uidOrganisationId>(\d+)<',it) or [0,'?'])[1], name=html.unescape(g('organisationName') or ''), add=html.unescape(g('organisationAdditionalName') or ''), legal=g('legalForm'), town=g('town'), canton=g('cantonAbbreviation'), status=g('uidregStatusEnterpriseDetail'), rating=g('rating'), hist=g('isHistoryMatch')))
    if not items and 'Fault' in r: res=[{'fault': re.sub('<[^>]+>',' ',r)[:200]}]
    out.write(json.dumps({'q': q, 'res': res}, ensure_ascii=False)+'\n'); out.flush()
    print(q, '->', len(res), [(x.get('uid'), x.get('name'), x.get('add'), x.get('canton'), x.get('status')) for x in res[:4]], flush=True)
    time.sleep(3.2)
