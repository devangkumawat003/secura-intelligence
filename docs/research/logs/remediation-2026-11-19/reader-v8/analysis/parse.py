import re,sys,json,collections
L='/Users/flytbasemacbookm5-1/Git/secura-intelligence/docs/research/logs/remediation-2026-11-19/phase7-eval'
def parse(path):
    cases={}; cur=None
    for line in open(path):
        m=re.match(r'^  (\S.*?\|[0-9a-f]{12}): expected (\d+), proposed (\d+), matched (\d+), quotes (\d+)/(\d+), overstated (\d+), invented dates (\d+), rejected again (\d+)',line)
        if m:
            cur=m.group(1); cases[cur]=dict(exp=int(m[2]),prop=int(m[3]),match=int(m[4]),over=int(m[7]),inv=int(m[8]),missed=[],extra=[]); continue
        m=re.match(r'^     (missed|extra)\s+(\S+?)=(.*?)(?: \| (.*))?$',line.rstrip('\n'))
        if m and cur:
            k=m[2]+'='+m[3].strip()
            cases[cur]['missed' if m[1]=='missed' else 'extra'].append((k,m[4] or ''))
    return cases
import os
L8='/Users/flytbasemacbookm5-1/Git/secura-intelligence/docs/research/logs/remediation-2026-11-19/reader-v8'
def load(label,files=None):
    d=L if os.path.exists(f'{L}/eval-{label}-try1.log') else L8
    files=files or sorted(f'{d}/{f}' for f in os.listdir(d) if f.startswith(f'eval-{label}-try') and f.endswith('.log'))
    good=[]
    for f in files:
        t=open(f).read()
        if 'Score:' in t and '\n  ! ' not in t: good.append(f)
    files=good
    return [parse(f) for f in files]
if __name__=='__main__':
    v1=load('v1'); v7=load('v7')
    gold=json.load(open('/Users/flytbasemacbookm5-1/Git/secura-intelligence/src/modules/extraction/evals/gold/cases.json'))['cases']
    print(len(v1[0]),len(v7[0]))
