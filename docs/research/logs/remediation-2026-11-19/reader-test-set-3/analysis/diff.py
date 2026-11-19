import json,collections,sys
from parse import load
A=sys.argv[1] if len(sys.argv)>1 else 'v1'; B=sys.argv[2] if len(sys.argv)>2 else 'v7'
ra=load(A); rb=load(B)
gold=json.load(open('/Users/flytbasemacbookm5-1/Git/secura-intelligence/src/modules/extraction/evals/gold/cases.json'))['cases']
def found(runs,cid,key):
    n=0
    for r in runs:
        c=r.get(cid)
        if c is None: continue
        if key not in [k for k,_ in c['missed']]: n+=1
    return n
tot=collections.Counter(); fa=collections.Counter(); fb=collections.Counter()
lost=[]; gained=[]
for g in gold:
    for e in g['expected']:
        key=f"{e['question']}.{e['field']}={e['value']}"
        q=e['question']; tot[q]+=1
        a=found(ra,g['id'],key); b=found(rb,g['id'],key)
        fa[q]+=a; fb[q]+=b
        if a/len(ra)-b/len(rb)>=0.6: lost.append((q,g['id'],key,a,b,e['words'][:160]))
        if b/len(rb)-a/len(ra)>=0.6: gained.append((q,g['id'],key,a,b))
print('question total  %s-found(avg) %s-found(avg)'%(A,B))
for q in tot: print(q,tot[q],round(fa[q]/len(ra),2),round(fb[q]/len(rb),2))
print('\nLOST (%s finds >= 2 more of 3 than %s):'%(A,B),len(lost))
for x in sorted(lost): print(' ',x[0],'|',x[1][:50],'|',x[2][:80],f'{A}={x[3]} {B}={x[4]}','|',x[5])
print('\nGAINED:',len(gained))
for x in sorted(gained): print(' ',x)
