import re,html,sys,time,urllib.request,json,os
from concurrent.futures import ThreadPoolExecutor
tpl, start, maxn, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
res=json.load(open(out)) if os.path.exists(out) else []
import urllib.error
LIMITED=[0]
seen={r['n'] for r in res}
def get(n):
    url=tpl.format(n=n)
    for attempt in range(4):
        try:
            t=urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0 (Macintosh) Chrome/130'}),timeout=20).read().decode('utf8','ignore'); break
        except urllib.error.HTTPError as e:
            if e.code==429: LIMITED[0]+=1; time.sleep(20*(attempt+1)); continue
            return None
        except Exception: return None
    else: return 'ERR'
    t=re.sub(r'<script.*?</script>|<style.*?</style>','',t,flags=re.S); t=html.unescape(re.sub(r'<[^>]+>',' ',t)); t=re.sub(r'\s+',' ',t)
    m=re.search(r'([^!]{1,120}?) is exhibiting at (Expo Seguridad M\S+ \d{4})',t); b=re.search(r'booth #\s*([0-9A-Za-z-]+)',t,flags=re.I)
    if m and '{{' not in m.group(1):
        name=m.group(1).split('REGISTER TODAY')[-1].split('REGISTER FOR FREE')[-1].split('Register for Free Today')[-1].strip(' !')
        return {'n':n,'url':url,'name':name,'edition':m.group(2),'booth':b.group(1) if b else None}
    return None
n=start; miss=0; t0=time.time()
with ThreadPoolExecutor(int(os.environ.get('THREADS','1'))) as ex:
    while n<=maxn and miss<60 and time.time()-t0<900:
        batch=list(range(n,min(n+10,maxn+1)))
        for r in ex.map(get,batch):
            if r=='ERR': print('stopped on 429 at',n); maxn=0; break
            if r: (res.append(r) if r['n'] not in seen else None); seen.add(r['n']); miss=0
            else: miss+=1
        n=batch[-1]+1; time.sleep(0.3)
json.dump(res,open(out,'w'),indent=0)
print(len(res),'found, next n',n,'miss',miss,'429s',LIMITED[0])
