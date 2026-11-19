# Intent rows a run gives on a page where the same run also gives a stronger stage (pilot or above): how many
# matched a gold intent row and how many were extras, per run. Estimates "no intent next to a stronger stage".
import json,collections,sys
from parse import load
gold=json.load(open('/Users/flytbasemacbookm5-1/Git/secura-intelligence/src/modules/extraction/evals/gold/cases.json'))['cases']
for lab in sys.argv[1].split(','):
    runs=load(lab); mi=ex=exall=0
    for r in runs:
        for g in gold:
            c=r[g['id']]
            missed=[k for k,_ in c['missed']]
            gv=[str(e['value']) for e in g['expected'] if e['question']=='stage']
            mm=collections.Counter(missed)
            matched=[]
            for v in gv:
                k=f'stage.stage={v}'
                if mm[k]>0: mm[k]-=1
                else: matched.append(v)
            extras=[k.split('=',1)[1] for k,_ in c['extra'] if k.startswith('stage.stage=')]
            stronger=any(v!='intent' for v in matched+extras)
            exall+=extras.count('intent')
            if stronger:
                mi+=matched.count('intent'); ex+=extras.count('intent')
    n=len(runs)
    print(lab,'intent extras (all)',round(exall/n,1),'| next to a stronger stage: matched',round(mi/n,1),'extra',round(ex/n,1))
