import json,re,sys,unicodedata,os
h=json.load(open('match-all.json'))
ex=json.load(open('existing.json'))
pageEds=ex['pageEds']
have={}
for r in ex['existing']: have.setdefault(r['account_id'],set()).add(r['edition_id'])
def strip(s): return ''.join(c for c in unicodedata.normalize('NFKD',s) if not unicodedata.combining(c))
names=set(sys.argv[1].split('|')) if len(sys.argv)>1 and sys.argv[1] else None
pat=sys.argv[2] if len(sys.argv)>2 and sys.argv[2] else None
n=int(sys.argv[3]) if len(sys.argv)>3 else 3
for x in h:
  if x['name']=='FlytBase': continue
  if names and x['name'] not in names: continue
  t=open(f"text/{x['page']}.txt",encoding='utf8').read()
  head=t[:300].split('\n')
  title=next((l for l in head if l.lower().startswith('title')),'')
  st=strip(t)
  term=pat or re.escape(x['matched'])
  occ=[m.start() for m in re.finditer(term, st, re.I)]
  if pat and not occ: continue
  eds=pageEds.get(x['page'],[])
  already=[e['label'] for e in eds if e['edition_id'] in have.get(x['accountId'],set())]
  if eds and len(already)==len(eds):
    print(f"= ALREADY {x['page'][:8]} {x['name']} @ {[str(e['series'])+' '+str(e['year']) for e in eds]}"); continue
  print(f"\n### {x['page'][:8]} {x['name']} ({x['country']}) <{x['matched']}> occ={len(occ)} {x['url'][:110]}\n    {title[:120]}\n    eds: {[str(e['series'])[:40]+' '+str(e['year']) for e in eds][:6]}  ALREADY: {already}")
  for o in occ[:n]: print('    …',st[max(0,o-110):o+110].replace('\n',' '))
