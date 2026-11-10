from kit2 import *
def none(x): return f'<span style="{MUTED}">{x}</span>'
def side(t, inner, link=None):
    l=f'<a href="{link[1]}.dc.html" style="{SMALL}">{link[0]}</a>' if link else ''
    return f'<section style="display: flex; flex-direction: column; gap: 12px"><div style="display: flex; justify-content: space-between; align-items: baseline; gap: 12px"><h2 style="{H2}">{t}</h2>{l}</div>{inner}</section>'
def item(a,f,b,flag=False): return f'<div style="display: flex; flex-direction: column; gap: 2px"><span style="display: flex; gap: 8px; align-items: center">{DOT if flag else ""}{L(a,f)}</span><span style="{MUTED}">{b}</span></div>'
act=[('British Transport Police','K_AccBTP','Money','Call-off awarded for DJI Dock 3 and M4TD drone-in-a-box hardware and support, to 2 Sep 2028.','They are buying docks now; how several of them will be run is still open.','Official record, UK Contracts Finder','Write to Simon Bachelor'),
     ('Police zone CARMA','K_AccOverview','Stage change','Dock stage is now Deployed: a fixed station started at the Port of Limburg in 2025.','The zone said the dock could extend across the whole zone after a positive test. Only the port is covered.','Agency annual report 2025','Brief the deal owner'),
     ('EU Drone Summit 2026','K_Events','Event','Brussels, 9–10 Nov. Three days away, and nobody has checked the programme for our leads.','If one of our champions is on the programme, Monday is the chance to meet them in person.','Belgian events list','Check the programme')]
rows=''.join(f'''<article style="display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 8px 32px; padding: 22px 0; border-bottom: 1px solid {LINE}; align-items: start"><div style="display: flex; flex-direction: column; gap: 6px; min-width: 0"><div style="display: flex; gap: 10px; align-items: baseline; flex-wrap: wrap">{L(a,f)}<span style="{SMALL}">{t}</span></div><div style="font-size: 17px; line-height: 26px">{w}</div><div style="{MUTED}">{AI}{y}</div><div style="{SMALL}">{e}</div></div><button style="{BTN}">{n}</button></article>''' for a,f,t,w,y,e,n in act)
ask=f'''<a href="K_Ask.dc.html" style="display: flex; flex-direction: column; gap: 10px; padding: 18px 20px; border: 1px solid {INK}; border-radius: 12px; background: #FFFFFF; text-decoration: none; color: {INK}">
  <span style="display: flex; gap: 8px; align-items: center; color: {MUT}"><span style="font-size: 11px; font-weight: 600; color: {AIC}">AI</span>Ask the agent, or give it a job</span>
  <span style="display: flex; gap: 10px; flex-wrap: wrap">{"".join(f'<span style="background: {FILL}; border-radius: 16px; padding: 4px 12px; font-size: 14px">{q}</span>' for q in ["Prepare me for the EU Drone Summit","Which top leads have nobody named?","Generate a Kundli for British Transport Police"])}</span>
</a>'''
terr=simple_table(['Country','Accounts','Signals this week','Kundlis','Waiting for review'],[[L('Belgium','K_Accounts'),'215','8','1 ready','31+'],['Norway','766',none('0'),none('0'),'<b style="font-weight: 600">864</b>'],['Netherlands','132',none('0'),none('0'),none('Not counted')]],640)
c=f'''<section style="display: flex; justify-content: space-between; align-items: flex-end; gap: 24px; flex-wrap: wrap"><div style="display: flex; flex-direction: column; gap: 8px; max-width: 680px"><span style="{MUTED}">Friday 6 November, Europe</span><h1 style="{H1}">3 things to do this week</h1><p style="margin: 0; {MUTED}">Nothing is overdue. 8 new signals since Wednesday. 1 change waits for your approval.</p></div><span style="{SMALL}">Signals live. Scores updated 07:00.</span></section>
{ask}
<div style="display: flex; flex-wrap: wrap; gap: 56px; align-items: flex-start">
  <div style="flex: 3 1 520px; min-width: 0; display: flex; flex-direction: column; gap: 40px">
    <section style="display: flex; flex-direction: column"><h2 style="{H2}; display: flex; align-items: center; gap: 10px; margin-bottom: 4px">{DOT}Priority</h2>{rows}<a href="K_Leads.dc.html" style="margin-top: 14px">See all leads, sorted by what changed</a></section>
    {side('Kundlis', item('Police zone CARMA','K_KundliView','Ready, 4 Nov. 3 records changed since: regenerate before the next call.')+item('British Transport Police','K_KundliGenerate','Generating now, about 15 minutes. 6 of 10 web searches done.')+f'<span style="{SMALL}">16 top leads have no Kundli yet. Each is one click on the account.</span>', ('All accounts','K_Accounts'))}
    {side('By country', terr+f'<span style="{SMALL}">Norway shows no signals because its suggestions are not reviewed, not because nothing happened.</span>')}
  </div>
  <aside style="flex: 2 1 300px; min-width: 0; display: flex; flex-direction: column; gap: 40px">
    {side('Waiting for you', item('Paul Putteman, Dendermonde','K_Ask','The agent proposes: decision maker, power only. Approve or reject.',True)+item('Peter Monnens, CARMA','K_AccContacts','New contact found on 2 pages. Review.'), ('Open Ask','K_Ask'))}
    {side('Upcoming editions', item('EU Drone Summit 2026','K_Events','Brussels, 9–10 Nov. Programme not checked.',True)+item('Fireforum Congress 2026','K_Events','Antwerp, 17 Nov. Fire zones; programme not checked.')+item('NestGen 2026','K_Events','2 champions registered: CARMA, Westkust.',True)+item('DroneVision 2027','K_EventSeries','Expected May. Propose a talk.'), ('All events','K_Events'))}
    {side('Tenders', item('5 dock tenders with no award','K_Accounts','All in Belgium. Largest: Antwerp police, €5M estimate.'))}
    {side('Gaps', item('10 top leads have nobody named','K_Leads','Each blocks outreach.')+item('2 leads with news over 12 months old','K_Leads','Breda, Slovakia fire corps.'), ('All leads','K_Leads'))}
  </aside>
</div>'''
write('K_Home', screen('Home','Home',[('Home',None)],c,1750))
print('home ok')
