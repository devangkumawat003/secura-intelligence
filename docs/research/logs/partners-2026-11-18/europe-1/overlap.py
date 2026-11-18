import json,glob,sys,os
os.chdir('/Users/flytbasemacbookm5-1/Git/secura-intelligence/docs/research/logs/events-2026-11-18')
items=set(sys.argv[1:])  # page id prefixes
for f in sorted(glob.glob('*events*.json')):
    try: d=json.load(open(f))
    except: continue
    if not isinstance(d,dict): continue
    evs={e['key']:e for e in d.get('events',[]) if e.get('item','')[:8] in items}
    if not evs: continue
    ppl={p['key']:p for p in d.get('people',[])}
    for k,e in evs.items():
        acc=set()
        for a in d.get('appearances',[]):
            if a.get('event')==k and a.get('person') in ppl: acc.add(ppl[a['person']].get('account'))
        for p in d.get('presences',[]):
            if p.get('event')==k: acc.add(p.get('account'))
        acc.discard(None)
        print(f"{f} {k} {e['name']} {e.get('year')} [{e['item'][:8]}]: {len(acc)} accounts: {'; '.join(sorted(acc))}")
