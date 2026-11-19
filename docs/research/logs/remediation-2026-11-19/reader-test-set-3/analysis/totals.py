# Per run averages on the current test set: matched, proposed, and gold stage rows found by value.
import json,collections,sys
from parse import load
gold=json.load(open('/Users/flytbasemacbookm5-1/Git/secura-intelligence/src/modules/extraction/evals/gold/cases.json'))['cases']
gs=collections.Counter(str(e['value']) for g in gold for e in g['expected'] if e['question']=='stage')
print('gold stage rows by value',dict(gs))
for lab in sys.argv[1].split(','):
    runs=load(lab); m=p=0; f=collections.Counter()
    for r in runs:
        for g in gold:
            c=r[g['id']]; m+=c['match']; p+=c['prop']
            miss=collections.Counter(k for k,_ in c['missed'])
            for e in g['expected']:
                if e['question']!='stage': continue
                k=f"stage.stage={e['value']}"
                if miss[k]>0: miss[k]-=1
                else: f[str(e['value'])]+=1
    n=len(runs)
    print(lab,'matched',round(m/n,1),'proposed',round(p/n,1),'| stage found',{k:round(v/n,1) for k,v in f.most_common()})
