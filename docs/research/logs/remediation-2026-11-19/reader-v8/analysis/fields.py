import json,collections,sys
from parse import load
labs=sys.argv[1].split(',')
gold=json.load(open('/Users/flytbasemacbookm5-1/Git/secura-intelligence/src/modules/extraction/evals/gold/cases.json'))['cases']
tot=collections.Counter()
for g in gold:
    for e in g['expected']: tot[e['question']+'.'+e['field']]+=1
res={}
for lab in labs:
    runs=load(lab); found=collections.Counter(); extra=collections.Counter()
    for r in runs:
        for g in gold:
            c=r[g['id']]; miss=collections.Counter(k for k,_ in c['missed'])
            for e in g['expected']:
                k=f"{e['question']}.{e['field']}={e['value']}"
                if miss[k]>0: miss[k]-=1
                else: found[e['question']+'.'+e['field']]+=1
            for k,_ in c['extra']: extra[k.split('=')[0]]+=1
    res[lab]=(found,extra,len(runs))
print(f"{'field':28s} gold "+' '.join(f'{l+" found":>10s} {l+" extra":>10s} {"prec":>5s}' for l in labs))
for f in sorted(set(tot)|set().union(*[set(res[l][1]) for l in labs]), key=lambda f:-tot[f]):
    print(f"{f:28s} {tot[f]:4d} "+' '.join(f'{res[l][0][f]/res[l][2]:10.1f} {res[l][1][f]/res[l][2]:10.1f} {res[l][0][f]/max(1,res[l][0][f]+res[l][1][f]):5.2f}' for l in labs))
