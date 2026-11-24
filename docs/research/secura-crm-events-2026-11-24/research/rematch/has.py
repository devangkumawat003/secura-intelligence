import sys,glob,re
for arg in sys.argv[1:]:
  pid,s=arg.split('|',1)
  t=open(glob.glob(f'text/{pid}*.txt')[0],encoding='utf8').read()
  nt=re.sub(r'\s+',' ',t)
  i=nt.find(s)
  print(('OK ' if i>=0 else 'NO ')+pid+' :: '+s + ('' if i>=0 else '   [ci:'+str(nt.lower().find(s.lower()))+']'))
