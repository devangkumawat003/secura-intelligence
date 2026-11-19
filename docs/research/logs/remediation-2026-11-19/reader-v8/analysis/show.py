import sys
from parse import load
labels=sys.argv[1].split(','); pat=sys.argv[2]
for lab in labels:
    runs=load(lab)
    for i,r in enumerate(runs):
        for cid,c in r.items():
            if pat in cid:
                print(f'== {lab} try{i+1} {cid[:60]} exp {c["exp"]} prop {c["prop"]} match {c["match"]} over {c["over"]} inv {c["inv"]}')
                for k,w in c['missed']: print('   missed',k[:90])
                for k,w in c['extra']: print('   extra ',k[:70],'|',w[:110].replace('\n',' '))
