from kit2 import *
import kit2
def none(x): return f'<span style="{MUTED}">{x}</span>'
STABS=[('Research sources','K_ResearchSources'),('AI agent','K_AgentSettings')]
TREE=[('Europe','Applies to every account',4,True),('Belgium','',12,False),('Norway','',3,False),('United Kingdom','',2,False),('Netherlands','',0,False),('Germany','',0,False),('40 more countries','',0,False)]
def tree(sel):
    rows=''
    for n,d,c,top in TREE:
        on=n==sel
        rows+=f'<a href="K_ResearchSources.dc.html" style="display: flex; justify-content: space-between; align-items: center; gap: 8px; padding: 8px 10px; {"" if top else "padding-left: 26px;"} border-radius: 6px; text-decoration: none; color: {INK}; {"background: "+FILL+"; font-weight: 600" if on else ""}"><span>{n}{f"<span style=\"display: block; {SMALL}; font-weight: 400\">{d}</span>" if d else ""}</span><span style="{SMALL}">{c if c else "none"}</span></a>'
    return f'<nav aria-label="Source levels" style="flex: 0 0 220px; display: flex; flex-direction: column; gap: 2px"><span style="{SMALL}; padding: 0 10px 6px">Level</span>{rows}<span style="{SMALL}; padding: 12px 10px 0">Accounts are researched with their country’s sources plus all Europe sources.</span></nav>'
def onoff(on): return f'<label style="display: flex; gap: 6px; align-items: center"><input type="checkbox" {"checked" if on else ""} style="{SEL}">{"On" if on else "Off"}</label>'
EU=[('TED, EU tenders','Tenders and awards','Dock and drone words, all EU languages','Daily','Open API','3 Nov 2026',True),
    ('Google News, per account','News','Account name + local drone words','Daily','Open','3 Nov 2026',True),
    ('Kohesio, EU-funded projects','Funding','Drone, dock, public safety','Monthly','Open','3 Nov 2026',True),
    ('Event calendars, Europe','Events','Public-safety drone events','Weekly','Open','3 Nov 2026',True)]
BE=[('Police zone sites, politie.be and police.be','Agency sites','News, council agendas, annual reports','Weekly','Blocks plain fetch: read through the crawler','3 Nov 2026',True),
    ('Lokaal Beslist','Council decisions','Drone permissions, purchases, Flemish councils','Weekly','Open data feed','3 Nov 2026',True),
    ('deliberations.be','Council decisions','Drone permissions, Walloon councils','Weekly','Slow: 2 minutes between pages','3 Nov 2026',True),
    ('Belgian e-Procurement','Tenders','Tenders below the EU limit','By hand','No data feed: checked by a person','Never',True),
    ('el-vinculo.com','Awards','Suppliers who won Belgian contracts','Monthly','Open','3 Nov 2026',True),
    ('Zone budgets and safety plans','Budgets','Drone budget lines, 2026–2031 plans','Monthly','Blocks plain fetch','3 Nov 2026',True),
    ('Police oversight body (COC)','Regulation','Opinions on police drones','Monthly','Open','3 Nov 2026',True),
    ('Federal and Flemish Parliament','Parliament','Written questions on drones','Weekly','Open','3 Nov 2026',True),
    ('VRT news','News','Drone and dock news','Daily','Open','3 Nov 2026',True),
    ('HBVL, Nieuwsblad, GvA','News','Regional drone news','Off','Publisher reserves text mining: your decision needed','Never',False),
    ('DroneVision, Governor of Liège','Events','Programme and speakers','Monthly','Slow: 10 seconds between pages','3 Nov 2026',True),
    ('Belgian Official Gazette','Laws and circulars','Drone circulars and royal decrees','Monthly','Blocks law pages to robots','Never',False)]
def rows(lst): return [[f'<b style="font-weight: 600">{n}</b>'+sub(t),w,(none('Off') if sc=='Off' else sc),(f'<b style="font-weight: 600">{a}</b>' if ('decision' in a or 'person' in a) else a),(none(l) if l=='Never' else l),onoff(on)] for n,t,w,sc,a,l,on in lst]
COLS=['Source','Watches for','Checked','Access','Last check','Status']
JOBS=[('Daily check','News and tenders: VRT, TED, Google News per account','Every weekday, 06:00','Mon 9 Nov, 06:00','Fri 6 Nov, done',True),
      ('Weekly check','Council decisions, zone sites, Parliament','Every Monday, 06:00','Mon 9 Nov, 06:00','Mon 2 Nov, done',True),
      ('Monthly check','Budgets, awards, oversight body, events','First Monday of the month','Mon 7 Dec, 06:00','Mon 2 Nov, done',True),
      ('Full re-research','All 215 accounts searched again from scratch','Every 90 days','Mon 1 Feb 2027','Tue 3 Nov, done',True),
      ('Manual check: Belgian e-Procurement','No data feed, so a person checks it','Reminder every 2 weeks','Mon 16 Nov','Never',True)]
jrows=[[f'<b style="font-weight: 600">{n}</b>'+sub(w),r,nx,(none(l) if l=='Never' else l),onoff(on),f'<button style="{LINKBTN}; font-size: 13px">Run now</button>'] for n,w,r,nx,l,on in JOBS]
sched=f'''<section style="display: flex; flex-direction: column; gap: 12px; padding-top: 24px; border-top: 1px solid {LINE}">
  <div style="display: flex; justify-content: space-between; align-items: baseline"><h3 style="margin: 0; font-size: 16px; font-weight: 600">Scheduled jobs, 5</h3><button style="{LINKBTN}">New job</button></div>
  '''+table(['Job','Runs','Next run','Last run','Status',''],jrows,select=False,minw=680)+f'''
  <div style="display: flex; gap: 24px; flex-wrap: wrap; {SMALL}"><span>Runs only 06:00–08:00, Mon–Fri</span><span>Budget: 60 paid page credits per run</span><span>Findings go to review first</span><button style="{LINKBTN}; font-size: 13px">Pause all Belgian jobs</button></div>
</section>'''

GRID='grid-template-columns: minmax(0, 2.8fr) 120px 160px 150px 90px 90px'
LC='#B9BCC2'
def vguide(): return f'<span aria-hidden="true" style="position: relative; flex: 0 0 22px"><span style="position: absolute; left: 10px; top: 0; bottom: 0; border-left: 1.5px solid {LC}"></span></span>'
def blank(): return '<span aria-hidden="true" style="flex: 0 0 22px"></span>'
def elbow(last): return f'<span aria-hidden="true" style="position: relative; flex: 0 0 22px"><span style="position: absolute; left: 10px; top: 0; {"height: 50%" if last else "bottom: 0"}; border-left: 1.5px solid {LC}"></span><span style="position: absolute; left: 10px; top: 50%; width: 12px; border-top: 1.5px solid {LC}"></span></span>'
def cell(x, right=False): return f'<span style="display: flex; align-items: center; {"justify-content: flex-end;" if right else ""} font-size: 14px; padding: 10px 0">{x}</span>'
def render(node, depth=0, anc=(), last=True, out=None):
    out=[] if out is None else out
    kind=node.get('kind','source'); name=node['name']; sub_=node.get('sub',''); kids=node.get('kids',[]); exp=node.get('open',bool(kids))
    guides=''.join(blank() if al else vguide() for al in anc[1:]) + (elbow(last) if depth>0 else '')
    chev=f'<span aria-hidden="true" style="flex: 0 0 16px; {MUTED}; font-size: 11px; align-self: center">{("▾" if exp else "▸") if (kids or node.get("collapsible")) else ""}</span>'
    weight='600' if kind in ('level','group','job') else '400'
    size='17px' if kind=='level' else '14px'
    bg=f'background: {FILL};' if kind=='level' else ''
    status=onoff(node.get('on',True)) if kind in ('job','source') else ''
    act=f'<button style="{LINKBTN}; font-size: 13px">{node["action"]}</button>' if node.get('action') else ''
    namecell=f'<span style="display: flex; align-items: stretch; min-width: 0">{guides}{chev}<span style="padding: 10px 0 10px 4px; min-width: 0"><span style="font-weight: {weight}; font-size: {size}">{name}</span>{f"<span style=\"display: block; {SMALL}\">{sub_}</span>" if sub_ else ""}</span></span>'
    out.append(f'<div role="row" style="display: grid; {GRID}; gap: 12px; padding: 0 12px; border-bottom: 1px solid {LINE}; align-items: stretch; {bg}">{namecell}{cell(node.get("type",""))}{cell(node.get("sched",""))}{cell(node.get("next",""))}{cell(status)}{cell(act,True)}</div>')
    if exp:
        for i,k in enumerate(kids): render(k, depth+1, anc+(last,), i==len(kids)-1, out)
    return out
B={x[0]:x for x in BE}; E={x[0]:x for x in EU}
def bs(n): x=B[n]; return {'name':x[0],'sub':x[2]+(' · '+x[4] if x[4] not in ('Open','Open data feed','Open API') else ''),'type':x[1],'on':x[6],'action':'Edit'}
def es(n): x=E[n]; return {'name':x[0]+f' <span style="{TAG}; margin-left: 6px">from Europe</span>','sub':x[2],'type':x[1],'on':x[6]}
EU_NEXT={'Daily':'Mon 9 Nov','Weekly':'Mon 9 Nov','Monthly':'Mon 7 Dec'}
tree_data={'kind':'level','name':'Europe','sub':'1,113 accounts in 45 countries','type':'Continent','action':'Add source','kids':[
  {'kind':'group','name':'Europe sources','sub':'Used for every account in every country','type':'4 sources','kids':[{'name':x[0],'sub':x[2],'type':x[1],'sched':x[3],'next':EU_NEXT.get(x[3],''),'on':x[6],'action':'Edit'} for x in EU]},
  {'kind':'level','name':'Belgium','sub':'215 accounts · 12 own sources + 4 from Europe','type':'Country','action':'Add source','kids':[
     {'kind':'job','name':'Daily check','sub':'3 sources','type':'Job','sched':'Weekdays, 06:00','next':'Mon 9 Nov, 06:00','action':'Run now','kids':[bs('VRT news'),es('TED, EU tenders'),es('Google News, per account')]},
     {'kind':'job','name':'Weekly check','sub':'5 sources','type':'Job','sched':'Mondays, 06:00','next':'Mon 9 Nov, 06:00','action':'Run now','kids':[bs('Police zone sites, politie.be and police.be'),bs('Lokaal Beslist'),bs('deliberations.be'),bs('Federal and Flemish Parliament'),es('Event calendars, Europe')]},
     {'kind':'job','name':'Monthly check','sub':'5 sources: el-vinculo, budgets, oversight body, DroneVision, Kohesio','type':'Job','sched':'First Monday','next':'Mon 7 Dec, 06:00','action':'Run now','collapsible':True,'open':False},
     {'kind':'job','name':'Manual check','sub':'Belgian e-Procurement: no data feed, a reminder for a person','type':'Job','sched':'Every 2 weeks','next':'Mon 16 Nov','action':'Run now','collapsible':True,'open':False},
     {'kind':'job','name':'Full re-research','sub':'All 215 accounts from scratch, every active source','type':'Job','sched':'Every 90 days','next':'Mon 1 Feb 2027','action':'Run now'},
     {'kind':'job','name':'Switched off','sub':'HBVL, Nieuwsblad, GvA (needs your decision) · Belgian Official Gazette','type':'2 sources','on':False,'collapsible':True,'open':False}]},
  {'kind':'level','name':'Norway','sub':'766 accounts · 3 own sources: Doffin needs an API key, eInnsyn forbids robots','type':'Country','action':'Add source','collapsible':True,'open':False},
  {'kind':'level','name':'United Kingdom','sub':'2 own sources: Contracts Finder, Find a Tender','type':'Country','action':'Add source','collapsible':True,'open':False},
  {'kind':'level','name':'Netherlands','sub':'132 accounts · no own sources yet','type':'Country','action':'Add source','collapsible':True,'open':False},
  {'kind':'level','name':'Germany','sub':'Not imported · no own sources','type':'Country','action':'Add source','collapsible':True,'open':False},
  {'kind':'level','name':'40 more countries','sub':'Country profiles only','type':'Countries','collapsible':True,'open':False}]}
head=f'<div role="row" style="display: grid; {GRID}; gap: 12px; padding: 8px 12px; border-bottom: 1px solid {LINE}; {SMALL}"><span>Name</span><span>Type</span><span>Schedule</span><span>Next run</span><span>Status</span><span></span></div>'
treetable=f'<div role="treegrid" aria-label="Research sources" style="overflow-x: auto"><div style="min-width: 940px">{head}{"".join(render(tree_data))}</div></div>'
defaults=f'<section style="display: flex; flex-direction: column; gap: 10px; padding-top: 24px; border-top: 1px solid {LINE}"><h2 style="{H2}">Defaults for every job</h2>'+simple_table(['Setting','Value'],[['Active hours','06:00–08:00, Monday to Friday'],['Budget per run','60 paid page credits; free sources not limited'],['New findings','Go to review first; nothing reaches an account until a person accepts it']],640)+'</section>'
c=page_header('Settings','Research sources: where the system looks for news about your accounts, and when.',f'<button style="{BTN}">Pause all research</button><button style="{BTN}">New job</button><a href="K_SourceAdd.dc.html" style="{PRIMARY}; display: flex; align-items: center; text-decoration: none">Add source</a>')+tabs(STABS,'Research sources')+\
  f'<p style="margin: 0; {MUTED}; max-width: 760px">Europe sources run for every account. Each country adds its own sources, grouped by the job that checks them. An account is researched with Europe’s sources plus its country’s.</p>'+treetable+defaults
write('K_ResearchSources', screen('Research sources','Settings',[('Settings','K_ResearchSources'),('Research sources',None)],c,2450))

# ===== ADD SOURCE =====
ctl=f'height: 38px; width: 100%; box-sizing: border-box; border: 1px solid {LINE}; border-radius: 8px; padding: 0 12px; font-family: inherit; font-size: 15px; background: #FFFFFF; color: {INK}'
def field(lab, ctrl, hint=''): return f'<label style="display: flex; flex-direction: column; gap: 6px"><span style="font-weight: 600">{lab}</span>{ctrl}{f"<span style=\"{SMALL}\">{hint}</span>" if hint else ""}</label>'
def sel(opts): return f'<select style="{ctl}">'+''.join(f'<option>{o}</option>' for o in opts)+'</select>'
def radio(name, opts, on=0): return '<div style="display: flex; flex-direction: column; gap: 6px">'+''.join(f'<label style="display: flex; gap: 8px; align-items: center"><input type="radio" name="{name}" {"checked" if i==on else ""} style="accent-color: {INK}">{o}</label>' for i,o in enumerate(opts))+'</div>'
form=f'''<div style="display: flex; flex-direction: column; gap: 24px; max-width: 640px">
  {field('Name', f'<input value="Antwerp police council decisions" style="{ctl}">')}
  {field('Web address', f'<input value="https://www.politie.be/5345/" style="{ctl}">','Any page, feed or search results page. The system checks that it can read it before saving.')}
  <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px">{field('Level', sel(['Belgium','Europe (all countries)','Norway','United Kingdom','Netherlands']), 'Europe sources are used for every country.')}{field('Type', sel(['Council decisions','Tenders and awards','Agency site','News','Trade press','Events','Budgets','Regulation','Funding']))}</div>
  {field('Watch for', f'<input value="drone, dronebox, drone-in-a-box, dock, DIAB" style="{ctl}">','Words in the source’s own language. Filled from the country profile; edit as needed.')}
  {field('Applies to', radio('applies',['All 215 Belgian accounts','Some agency types: Local police','One account: Police zone Antwerpen'],2))}
  <section style="display: flex; flex-direction: column; gap: 12px; padding-top: 16px; border-top: 1px solid {LINE}"><span style="font-weight: 600">Schedule</span>
    {radio('sched',['Same as Belgium: weekly checks, full re-research every 90 days','Custom'],1)}
    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px; padding-left: 24px">{field('Check every', sel(['Day','Week','2 weeks','Month','3 months']))}{field('Only on', sel(['Any day','Monday to Friday','Mondays']))}{field('Active from', f'<input type="date" value="2026-11-09" style="{ctl}">')}{field('Active until', f'<input type="date" value="2027-03-31" style="{ctl}">','Leave empty to run with no end date.')}</div>
  </section>
  {field('Trust level', sel(['Official record','Press','Trade press','Weak: never confirms a fact alone']))}
  <label style="display: flex; gap: 8px; align-items: center"><input type="checkbox" checked style="{SEL}">Notify me when this source finds something new</label>
  <div style="display: flex; gap: 8px"><button style="{PRIMARY}">Save source</button><a href="K_ResearchSources.dc.html" style="{BTN}; display: flex; align-items: center; text-decoration: none">Cancel</a></div>
</div>'''
c=f'<header style="display: flex; flex-direction: column; gap: 8px"><h1 style="{H1}">Add a research source</h1><span style="{MUTED}">The system will check this source on the schedule you set. Anything it finds goes to review before it reaches an account.</span></header>'+form
write('K_SourceAdd', screen('Add research source','Settings',[('Settings','K_ResearchSources'),('Research sources','K_ResearchSources'),('Add source',None)],c,1650))
print('sources ok')
