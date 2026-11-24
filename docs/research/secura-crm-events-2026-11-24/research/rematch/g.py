import sys,re,glob
pid,pat=sys.argv[1],sys.argv[2]; n=int(sys.argv[3]) if len(sys.argv)>3 else 3; w=int(sys.argv[4]) if len(sys.argv)>4 else 160
f=glob.glob(f'text/{pid}*.txt')[0]; t=open(f,encoding='utf8').read()
print('##',pid,' '.join(t.split('\n')[1:4])[:220])
for i,m in enumerate(re.finditer(pat,t,re.I)):
  if i>=n: break
  print('   …',t[max(0,m.start()-w):m.end()+w].replace('\n',' '))
