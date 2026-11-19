# For each version: how often (runs out of 3) it found each row test set 3 added, and matched / proposed on the
# re-filed cases on set 2 vs set 3. Reads ../set2-check and ../set3 logs and ../../reader-test-set-3.json.
import json,collections,sys,os
import parse
B='/Users/flytbasemacbookm5-1/Git/secura-intelligence/docs/research/logs/remediation-2026-11-19/reader-test-set-3'
log=json.load(open(B+'.json'))
gold=json.load(open('/Users/flytbasemacbookm5-1/Git/secura-intelligence/src/modules/extraction/evals/gold/cases.json'))['cases']
def runs(d,lab): return [parse.parse(f'{B}/{d}/eval-{lab}-try{t}.log') for t in (1,2,3)]
for lab in ('v1','v7','v9'):
    r3=runs('set3',lab); r2=runs('set2-check',lab)
    print(f'\n== {lab}')
    for ch in log['changes']:
        if ch['change']=='add_row':
            cid=gold[ch['case']]['id']; k=f"{ch['row']['question']}.{ch['row']['field']}={ch['row']['value']}"
            n=sum(1 for r in r3 if k not in [m for m,_ in r[cid]['missed']])
            print(f"  d{ch['decision']} case {ch['case']:3d} {k:28s} found {n}/3  {cid[:45]}")
        else:
            c3=[r[ch['after']['id']] for r in r3]; c2=[r[ch['before']['id']] for r in r2]
            f=lambda cs: f"matched {sum(c['match'] for c in cs)/3:.1f}/{cs[0]['exp']} proposed {sum(c['prop'] for c in cs)/3:.1f}"
            print(f"  d3 case {ch['case']:3d} set2 {f(c2)} | set3 {f(c3)}  {ch['after']['id'][:45]}")
