import sys,collections
from parse import load
labs=sys.argv[1].split(',')
tab={}
for lab in labs:
    runs=load(lab); c=collections.Counter(); p=0; m=0; o=0; inv=0
    for r in runs:
        for cid,x in r.items():
            p+=x['prop']; m+=x['match']; o+=x['over']; inv+=x['inv']
            for k,w in x['extra']:
                q=k.split('=')[0]; c[q]+=1
    tab[lab]=c
    print(lab,'proposed/run',p/3,'matched/run',m/3,'over',o/3,'inv',inv/3)
keys=sorted(set().union(*[set(t) for t in tab.values()]),key=lambda k:-tab[labs[0]][k])
print('extra rows per run by field:')
for k in keys: print(f'  {k:28s}',' '.join(f'{tab[l][k]/3:6.1f}' for l in labs))
print('  total',' '.join(f'{sum(tab[l].values())/3:6.1f}' for l in labs))
