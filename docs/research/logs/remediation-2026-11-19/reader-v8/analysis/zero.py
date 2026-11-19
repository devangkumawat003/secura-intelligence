import json,sys
from parse import load
import os
B='/Users/flytbasemacbookm5-1/Git/secura-intelligence/docs/research/logs/remediation-2026-11-19'
def R(l): return f'{B}/phase7-eval/raw' if os.path.exists(f'{B}/phase7-eval/raw/{l}-try1') else f'{B}/reader-v8/raw'
gold=json.load(open('/Users/flytbasemacbookm5-1/Git/secura-intelligence/src/modules/extraction/evals/gold/cases.json'))['cases']
labs=sys.argv[1:] or ['v1','v7']
runs={l:load(l) for l in labs}
for i,g in enumerate(gold):
    row=[]
    for l in labs:
        row.append(sum(1 for r in runs[l] if r[g['id']]['prop']==0 and r[g['id']]['exp']>0))
    if any(row) and len(set(row))>1:
        names={}
        for l in labs:
            ns=set()
            for t in (1,2,3):
                try:
                    d=json.load(open(f'{R(l)}/{l}-try{t}/{i}.json'))
                    ns|={a['name'] for a in d['agencies']}
                except Exception as e: pass
            names[l]=sorted(ns)[:6]
        print(i,g['id'][:55],'zero-runs',dict(zip(labs,row)),'| gold aliases',g['agency'].get('aliases',[])[:3])
        for l in labs: print('     ',l,names[l])
