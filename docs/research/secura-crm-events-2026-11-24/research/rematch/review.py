import json,re,sys,unicodedata
h=json.load(open('match-all.json'))
ex=json.load(open('existing.json')); pageEds=ex['pageEds']
have={}
for r in ex['existing']: have.setdefault(r['account_id'],set()).add(r['edition_id'])
def strip(s): return ''.join(c for c in unicodedata.normalize('NFKD',s) if not unicodedata.combining(c))
# case-sensitive patterns for noisy names; None = use matched term case-insensitively
CS={
 'Signal Security': r'(?i:signal security|teamsignal)',
 'Navigate': r'\bNAVIGATE\b|\bNavigate(?! (?:the|to|through|your|a|an|complex|this|these|our|their|it|and|in|uncertain|new|today|tomorrow|regulatory|challenges|change|evolving|emerging)\b)|navigate\.pl',
 'Siemens': r'\bSiemens\b|SIEMENS',
 'Securitas AB': r'\bSecuritas\b|SECURITAS',
 'Securitas Oy': r'\bSecuritas\b|SECURITAS',
 'Securitas Technology BV': r'\bSecuritas\b|SECURITAS',
 'ASTRID': r'\bASTRID\b|\bAstrid\b(?! [A-Z][a-z])',
 'Seiler': r'Seiler (?:Geo|Public|Instrument|Inc|Tech|Design)|seilerinst|SEILER',
 'Terni': r'Terni',
}
SKIP_ACC={'FlytBase'}
groups={}
for x in h:
  if x['name'] in SKIP_ACC: continue
  t=open(f"text/{x['page']}.txt",encoding='utf8').read(); st=strip(t)
  eds=pageEds.get(x['page'],[])
  already=[e for e in eds if e['edition_id'] in have.get(x['accountId'],set())]
  if eds and len(already)==len(eds): continue
  pat=CS.get(x['name']) or re.escape(strip(x['matched'])) 
  flags=0 if x['name'] in CS else re.I
  occ=[m.start() for m in re.finditer(pat, st, flags)]
  if not occ: continue
  title=next((l[7:] for l in t[:400].split('\n') if l.startswith('title:')),'')
  key=x['page']
  groups.setdefault(key,{'url':x['url'],'title':title,'eds':eds,'already':already,'c':[]})['c'].append((x,occ,st))
# collapse securitas trio
out=[]
for p,g in groups.items():
  out.append(f"\n### {p[:8]} {g['url'][:120]}\n  T: {g['title'][:110]}\n  E: {[str(e['series'])[:45]+' '+str(e['year']) for e in g['eds']][:5]}")
  seen=set()
  for x,occ,st in g['c']:
    nm=x['name']; 
    if nm.startswith('Securitas') and nm!='Securitas Spain':
      if 'sec' in seen: out[-1]+=f" [also {nm}]"; continue
      seen.add('sec'); nm='Securitas*'
    al=[e['series'][:30]+' '+str(e['year']) for e in g['already'] ] if any(True for e in g['already']) else []
    out.append(f"  - {nm} ({x['country']}) occ={len(occ)}" + (f" already@{[str(e['year']) for e in g['eds'] if e['edition_id'] in have.get(x['accountId'],set())]}" if g['eds'] else ''))
    for o in occ[:int(sys.argv[1]) if len(sys.argv)>1 else 2]: out.append('      … '+st[max(0,o-100):o+110].replace('\n',' '))
open('review.txt','w').write('\n'.join(out))
print(len(groups),'pages', sum(len(g['c']) for g in groups.values()),'cands')
