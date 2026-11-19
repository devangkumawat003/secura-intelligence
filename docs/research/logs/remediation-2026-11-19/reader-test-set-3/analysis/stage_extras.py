# Stage extras per run on the current test set: duplicates of a stage value the page's gold holds (and the run
# matched), extras of a value the page's gold holds more than once, and extras of values the gold lacks, by value.
import json,collections,sys
from parse import load
gold=json.load(open('/Users/flytbasemacbookm5-1/Git/secura-intelligence/src/modules/extraction/evals/gold/cases.json'))['cases']
for lab in sys.argv[1].split(','):
    runs=load(lab); dup=0; new=collections.Counter(); pages=collections.Counter()
    for r in runs:
        for g in gold:
            c=r[g['id']]; gv={str(e['value']) for e in g['expected'] if e['question']=='stage'}
            for k,w in c['extra']:
                if not k.startswith('stage.stage='): continue
                v=k.split('=',1)[1]
                if v in gv: dup+=1
                else: new[v]+=1; pages[(g['id'][:40],v)]+=1
    n=len(runs)
    print(lab,'runs',n,'| duplicate of a gold value',round(dup/n,1),'| new value',{k:round(v/n,1) for k,v in new.most_common()},'| total',round((dup+sum(new.values()))/n,1))
    if len(sys.argv)>2: 
        for (p,v),k in pages.most_common(25): print('    ',k,v,p)
