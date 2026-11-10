from kit2 import *
def none(x): return f'<span style="{MUTED}">{x}</span>'
# ===== LEADS =====
def viewtoggle(active):
    return '<div role="group" aria-label="View" style="display: flex; gap: 2px; background: '+FILL+'; border-radius: 8px; padding: 3px">'+''.join(f'<a href="{f}.dc.html" style="height: 30px; padding: 0 14px; border-radius: 6px; display: flex; align-items: center; text-decoration: none; font-size: 14px; {"background: #FFFFFF; font-weight: 600; box-shadow: 0 0 0 1px "+LINE if n==active else "color: "+MUT}">{n}</a>' for n,f in [('List','K_Leads'),('Board','K_LeadsBoard')])+'</div>'

LD=[('British Transport Police','UK, national police','K_AccBTP','Simon Bachelor','Buying DJI Dock 3 now; how they will run them is still open','None known','4','5 Nov 2026','Not scored',True),
    ('Police zone CARMA','Belgium, local police','K_AccOverview','Bart Ramaekers, champion','Test went well; only the port is covered','NestGen 2026','3','28 Oct 2026','Tier 2',True),
    ('Police zone Westkust','Belgium, local police','K_AccOverview','Christiaan De Ridder, champion','96-mission dock test this summer','NestGen 2026','2','22 Jul 2026','Tier 2',True),
    ('Croatian Mountain Rescue Service','Croatia, search and rescue','K_AccOverview','No contact named','Testing a DJI Dock 4 prototype','None known','3','15 Oct 2026','Not scored',False),
    ('Calabria Region','Italy, regional government','K_AccOverview','Raffaele Mangiardi','Uses a DJI dock for wildfire work','None known','2','19 Oct 2026','Not scored',False),
    ('Tatra Volunteer Mountain Rescue','Poland, search and rescue','K_AccOverview','Marcin Józefowicz','Bought a DJI Dock 3 system','None known','2','20 Mar 2026','Not scored',False),
    ('Hamburg Police','Germany, police','K_AccOverview','No contact named','Testing a DJI Dock 3 trailer','None known','3','24 May 2026','Not scored',False),
    ('Police zone Antwerpen','Belgium, local police','K_AccOverview','No contact named','€5M drone-in-a-box tender, no winner yet','None known','2','3 Nov 2026','Not scored',False),
    ('Municipality of Breda','Netherlands, municipality','K_AccOverview','No contact named','DJI Dock 2 in 2024, nothing since','None known','3','<b style="font-weight: 600">25 Jun 2024</b>','Not scored',False)]
def nm(x): return none(x) if x in ('No contact named','None known','Not scored') else x
rows=[[(f'<span style="display: inline-flex; gap: 8px; align-items: center">{DOT}' if p else '<span>')+L(a_,f)+'</span>'+sub(t),nm(tier),nm(w),f'<span style="font-size: 11px; font-weight: 600; color: {AIC}; margin-right: 6px">AI</span>{y}',(f'<b style="font-weight: 600">{e}</b>' if e!='None known' else nm(e)),g,d] for a_,t,f,w,y,e,g,d,tier,p in LD]
legend=help_details('How to read this table',[('Lead','An account with a dock where we should start a conversation. Most are not in FlytForce yet.'),('Orange dot','Something to act on this week.'),('Why contact them now','One line written by the AI from the latest verified records.'),('Next event','The next event where one of their people will be.'),('Open questions','Facts we still don’t know about the lead. The list is on the account page.')])
c=page_header('Leads','Accounts with a dock that we should contact, sorted by what changed most recently. 3 to act on this week; 10 have no contact named yet.',viewtoggle('List')+f'<button style="{BTN}">Export</button>')+\
  f'<div style="display: flex; flex-direction: column; gap: 6px"><span style="{SMALL}">Quick views</span>'+filterbar(['All leads, 18','Act this week, 3','No contact named, 10','Contact at an upcoming event, 2','Not in FlytForce, 16'],0,(),'')+'</div>'+\
  filter_controls([('SCUBA tier',['All tiers','Tier 1','Tier 2','Tier 3','Not scored']),('Country',['All countries','Belgium','United Kingdom','Poland','Netherlands','Other']),('Agency type',['All types','Local police','National police','Fire and rescue','Search and rescue','Municipality']),('Dock stage',['Any stage','Intent','Pilot','Procurement','Deployed'])],'Lead name')+\
  table(['Lead','SCUBA tier','Main contact',th_info('Why contact them now','One line written by the AI from the latest verified records'),th_info('Next event','The next event where one of their people will be'),th_info('Open questions','Facts we still do not know about the lead'),'Last update'],rows,select=False,minw=1120,total='1–9 of 18')+legend
write('K_Leads', screen('Leads','Leads',[('Leads',None)],c,1500))


# ===== LEADS BOARD =====
def card(n,meta,tier,who,flag=False,event=None,oq=0,upd='',extra=None):
    w=none(who) if who=='No contact named' else who
    tags=[]
    if event: tags.append(f'<span style="{TAG}">{event}</span>')
    if extra: tags.append(f'<span style="{TAG}">{extra}</span>')
    return f'''<a href="K_AccOverview.dc.html" style="display: flex; flex-direction: column; gap: 6px; padding: 12px 14px; background: #FFFFFF; border: 1px solid {LINE}; border-radius: 10px; text-decoration: none; color: {INK}">
      <span style="display: flex; gap: 8px; align-items: center; justify-content: space-between"><span style="display: flex; gap: 8px; align-items: center; font-weight: 600">{DOT if flag else ""}{n}</span><span style="{SMALL}; white-space: nowrap">{tier}</span></span>
      <span style="{SMALL}">{meta}</span><span style="font-size: 14px">{w}</span>
      {('<span style="display: flex; gap: 6px; flex-wrap: wrap">'+"".join(tags)+'</span>') if tags else ''}
      <span style="display: flex; justify-content: space-between; {SMALL}"><span>{oq} open questions</span><span>{upd}</span></span></a>'''
COLS=[('Researching','No contact named yet, or key facts missing.',10,[card('Croatian Mountain Rescue','Croatia, search and rescue','Not scored','No contact named',oq=3,upd='15 Oct'),card('Hamburg Police','Germany, police','Not scored','No contact named',oq=3,upd='24 May'),card('Police zone Antwerpen','Belgium, local police','Not scored','No contact named',oq=2,upd='3 Nov'),card('Municipality of Breda','Netherlands, municipality','Not scored','No contact named',oq=3,upd='Jun 2024',extra='No news since 2024')],'+6 more'),
      ('Ready to contact','A contact and a reason are known.',6,[card('British Transport Police','UK, national police','Not scored','Simon Bachelor',flag=True,oq=4,upd='5 Nov',extra='Email not found'),card('Calabria Region','Italy, regional government','Not scored','Raffaele Mangiardi',oq=2,upd='19 Oct',extra='Email not found'),card('Tatra Mountain Rescue','Poland, search and rescue','Not scored','Marcin Józefowicz',oq=2,upd='20 Mar',extra='Email not found')],'+3 more'),
      ('In outreach','In a lemlist campaign.',0,[],None),
      ('Replied or meeting booked','They answered, or a meeting is set.',0,[],None),
      ('Handed to sales','A deal exists in FlytForce. Its stage is read from FlytForce.',2,[card('Police zone CARMA','Belgium, local police','Tier 2','Bart Ramaekers',flag=True,event='NestGen 2026',oq=3,upd='28 Oct',extra='Deal: open'),card('Police zone Westkust','Belgium, local police','Tier 2','Christiaan De Ridder',flag=True,event='NestGen 2026',oq=2,upd='22 Jul',extra='Deal: open')],None)]
def col(n,d,count,cards,more):
    body=''.join(cards) if cards else f'<div style="padding: 16px 12px; border: 1px dashed #C9CBCF; border-radius: 10px; {SMALL}">No leads here yet. {"Cards arrive when you add contacts to lemlist." if n=="In outreach" else "Cards arrive when lemlist reports a reply or a meeting is logged." if n.startswith("Replied") else ""}</div>'
    m=f'<button style="{LINKBTN}; font-size: 13px; color: {MUT}; align-self: flex-start">{more}</button>' if more else ''
    return f'<section aria-label="{n}" style="flex: 0 0 236px; display: flex; flex-direction: column; gap: 10px; background: {FILL}; border-radius: 12px; padding: 12px"><div style="display: flex; flex-direction: column; gap: 2px"><div style="display: flex; justify-content: space-between; align-items: baseline"><span style="font-weight: 600">{n}</span><span style="{SMALL}">{count}</span></div><span style="{SMALL}">{d}</span></div>{body}{m}</section>'
board_html=f'<div style="overflow-x: auto; padding-bottom: 8px"><div style="display: flex; gap: 12px; align-items: flex-start; min-width: {5*248}px">{"".join(col(*c_) for c_ in COLS)}</div></div>'
MOVES=[['Researching → Ready to contact','A contact is named and a reason to reach out exists','System, or the agent when it finds the contact'],
       ['Ready to contact → In outreach','Contacts are added to a lemlist campaign','A person, or the agent when you approve its draft'],
       ['In outreach → Replied or meeting booked','lemlist reports a reply, or a meeting is logged','System'],
       ['Any → Handed to sales','A deal is created in FlytForce','System'],
       ['Any → Not now','Someone pauses the lead','A person or the agent, with a reason']]
c=page_header('Leads','The same 18 leads, shown by how far we have got with each. Cards move by themselves as things happen; anyone can also drag them.',viewtoggle('Board')+f'<button style="{BTN}">Export</button>')+\
  filter_controls([('SCUBA tier',['All tiers','Tier 1','Tier 2','Tier 3','Not scored']),('Country',['All countries','Belgium','United Kingdom','Other']),('Account owner',['Anyone','Me','Unassigned'])],'Lead name')+\
  board_html+f'<span style="{SMALL}">Not now: 0 leads paused. <button style="{LINKBTN}; font-size: 13px">Show</button></span>'+\
  f'<section style="display: flex; flex-direction: column; gap: 12px; padding-top: 24px; border-top: 1px solid {LINE}"><h2 style="{H2}">What moves a card</h2><span style="{MUTED}">Every move, by a person, the system or the agent, is written to the account’s History with the reason.</span>'+simple_table(['Move','When','Who'],MOVES,860)+'</section>'
write('K_LeadsBoard', screen('Leads board','Leads',[('Leads','K_Leads'),('Board',None)],c,1650))

# ===== OUTREACH =====
def empty(text, action='Ask agent to find', link='K_Ask'):
    return f'<div style="display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; padding: 16px 0"><span style="{MUTED}">{text}</span><a href="{link}.dc.html" style="font-size: 14px">{action}</a></div>'
OT=[('Campaigns','K_Outreach'),('Playbooks','K_OutPlaybooks'),('Resources','K_OutResources')]
def btn(t,primary=False,link=None):
    st=PRIMARY if primary else BTN
    return f'<a href="{link}.dc.html" style="{st}; height: 32px; display: inline-flex; align-items: center; text-decoration: none; font-size: 13px">{t}</a>' if link else f'<button style="{st}; height: 32px; font-size: 13px">{t}</button>'
conn=f'''<div style="display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; padding: 14px 18px; background: #FFFFFF; border: 1px solid {LINE}; border-radius: 10px"><div style="display: flex; flex-direction: column; gap: 2px"><span style="font-weight: 600">lemlist: not connected</span><span style="{SMALL}">lemlist sends the emails and tracks opens and replies. Campaigns created here are created in lemlist when you start them.</span></div><button style="{PRIMARY}">Connect lemlist</button></div>'''
CAMP=[('Belgian police, first contact','Local police, Belgium','Small buys under the limits, v1','PZ Westkust one-pager','Ready','0'),
      ('Fire and rescue, first contact','Fire and rescue, all countries','Fire services went first, v1','BFKL case study','Ready','0'),
      ('National police, first contact','National police, all countries','National police roll-outs, v1',none('None chosen'),'Draft','0')]
def actions(st_):
    if st_=='Draft': return btn('Finish setup',link='K_CampaignNew')
    if st_=='Ready': return btn('Start',True)+' '+btn('Edit',link='K_CampaignNew')
    if st_=='Running': return btn('Pause')+' '+btn('Stop')
    return btn('Resume')+' '+btn('Stop')
crow=[[f'<b style="font-weight: 600">{n}</b>'+sub(f),p,r,('<b style="font-weight: 600">Ready</b>' if st_=='Ready' else none(st_)),ppl,f'<span style="display: inline-flex; gap: 6px">{actions(st_)}</span>'] for n,f,p,r,st_,ppl in CAMP]
states=help_details('What each campaign status means',[('Draft','Being set up. Nothing is sent.'),('Ready','Set up and waiting. Start creates it in lemlist and begins sending.'),('Running','lemlist is sending. Pause holds the next emails; Stop ends it for everyone.'),('Paused','Nothing is sent until you resume. Replies still come in.'),('Stopped','Finished early. People stay in the history; nobody gets more emails.')])
c=page_header('Outreach','Campaigns, the playbooks they follow and the resources they send. Sending runs in lemlist.',f'<a href="K_CampaignNew.dc.html" style="{PRIMARY}; display: flex; align-items: center; text-decoration: none">New campaign</a>')+tabs(OT,'Campaigns')+f'<p style="margin: 0; {MUTED}; max-width: 780px">A <b style="font-weight: 600; color: {INK}">playbook</b> is a reusable email sequence: the steps and what each email says. A <b style="font-weight: 600; color: {INK}">campaign</b> sends one playbook to a list of contacts, on a schedule, through lemlist. One playbook can be used by many campaigns.</p>'+conn+\
  f'<section style="display: flex; flex-direction: column; gap: 12px"><h2 style="{H2}">Campaigns</h2>'+table(['Campaign','Playbook','Resource sent','Status','People',''],crow,select=False,minw=980)+states+'</section>'+\
  f'<section style="display: flex; flex-direction: column; gap: 12px; padding-top: 24px; border-top: 1px solid {LINE}"><h2 style="{H2}">People in campaigns</h2>'+filter_controls([('Campaign',['All campaigns','Belgian police','Fire and rescue','National police']),('Status',['Any','In progress','Replied','Bounced','Finished'])],'Name or account')+empty('Nobody is in a campaign yet. Start one, then add contacts from any account.','Go to Contacts','K_Contacts')+'</section>'
write('K_Outreach', screen('Outreach','Outreach',[('Outreach',None)],c,1550))

# ----- New campaign -----
ctl=f'height: 38px; width: 100%; box-sizing: border-box; border: 1px solid {LINE}; border-radius: 8px; padding: 0 12px; font-family: inherit; font-size: 15px; background: #FFFFFF; color: {INK}'
def field(lab, ctrl, hint=''): return f'<label style="display: flex; flex-direction: column; gap: 6px"><span style="font-weight: 600">{lab}</span>{ctrl}{f"<span style=\"{SMALL}\">{hint}</span>" if hint else ""}</label>'
def sel(opts): return f'<select style="{ctl}">'+''.join(f'<option>{o}</option>' for o in opts)+'</select>'
def stepper(cur):
    names=['Audience','Playbook','Schedule','Review and launch']
    out=''
    for i,n in enumerate(names):
        on=i==cur; done=i<cur
        circ=f'<span style="width: 26px; height: 26px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 13px; font-weight: 600; {"background: "+INK+"; color: #FFFFFF" if on else "background: "+FILL+"; color: "+MUT}">{i+1}</span>'
        out+=f'<div style="display: flex; gap: 8px; align-items: center">{circ}<span style="{"font-weight: 600" if on else MUTED}">{n}</span></div>'+('' if i==3 else f'<span style="flex: 1; height: 1px; background: {LINE}; min-width: 24px"></span>')
    return f'<nav aria-label="Steps" style="display: flex; align-items: center; gap: 12px">{out}</nav>'
AUD=[('Bart Ramaekers','Police zone CARMA','Champion'),('Christiaan De Ridder','Police zone Westkust','Champion'),('Dimitry Van Damme','PZ Blankenberge-Zuienkerke','Champion'),('Patrice De Mets','PZ Geraardsbergen-Lierde','Champion')]
arows=[[f'<b style="font-weight: 600">{n}</b>'+sub(a_),st_,none('Not found'),'<b style="font-weight: 600">Will be skipped</b>'+sub('Needs an email')] for n,a_,st_ in AUD]
radio=lambda name,opts,on=0: '<div style="display: flex; flex-direction: column; gap: 6px">'+''.join(f'<label style="display: flex; gap: 8px; align-items: center"><input type="radio" name="{name}" {"checked" if i==on else ""} style="accent-color: {INK}">{o}</label>' for i,o in enumerate(opts))+'</div>'
main=f'''<section style="flex: 1 1 560px; min-width: 0; display: flex; flex-direction: column; gap: 20px">
  <h2 style="{H2}">Step 1: Audience</h2>
  {field('Campaign name', f'<input value="Belgian police, first contact" style="{ctl}">')}
  <div style="display: flex; flex-direction: column; gap: 8px"><span style="font-weight: 600">Add contacts from</span>{radio('src',['A saved view: Contacts › Champions, Belgium, local police','Selected accounts','Contacts you ticked on an account'],0)}</div>
  <div style="display: flex; flex-direction: column; gap: 8px"><div style="display: flex; justify-content: space-between; align-items: baseline"><span style="font-weight: 600">Contacts in this campaign: 4</span><button style="{BTN}; height: 32px; font-size: 13px">Find emails for 4 contacts</button></div>
    {table(['Contact','Status','Email','Sending'],arows,select=True,minw=600)}
    <span style="{SMALL}">Contacts without an email stay in the list but are skipped until one is found.</span></div>
</section>'''
summary=f'''<aside style="flex: 0 1 320px; min-width: 260px; display: flex; flex-direction: column; gap: 12px; padding: 18px; background: #FFFFFF; border: 1px solid {LINE}; border-radius: 12px; align-self: flex-start">
  <span style="font-weight: 600">Campaign summary</span>
  <div style="display: grid; grid-template-columns: 90px minmax(0, 1fr); gap: 8px 12px; font-size: 14px">
    <span style="{MUTED}">Audience</span><span>4 contacts; 0 ready to send</span>
    <span style="{MUTED}">Playbook</span><span>Small buys under the limits, v1 · 5 steps over 22 days</span>
    <span style="{MUTED}">Attachment</span><span>PZ Westkust case study, latest version</span>
    <span style="{MUTED}">Sending hours</span><span>Tue–Thu, 08:30–10:30 recipient time</span>
    <span style="{MUTED}">Sender</span><span>{none('lemlist not connected')}</span>
  </div>
  <div style="display: flex; gap: 8px; padding-top: 4px"><a href="K_CampaignNew2.dc.html" style="{PRIMARY}; display: flex; align-items: center; text-decoration: none">Next: Playbook</a><button style="{BTN}">Save draft</button></div>
</aside>'''
c=f'''<header style="display: flex; justify-content: space-between; align-items: flex-end; gap: 24px; flex-wrap: wrap"><div style="display: flex; flex-direction: column; gap: 8px"><h1 style="{H1}">New campaign</h1><span style="{MUTED}">A campaign sends one playbook to a list of contacts. The playbook decides what is sent; the campaign decides to whom and when.</span></div><a href="K_Outreach.dc.html" style="{LINKBTN}">Cancel</a></header>
{stepper(0)}
<div style="display: flex; flex-wrap: wrap; gap: 32px; align-items: flex-start">{main}{summary}</div>'''
write('K_CampaignNew', screen('New campaign','Outreach',[('Outreach','K_Outreach'),('New campaign',None)],c,1250))

PBS=[('Small buys under the limits','Local police','5 steps over 22 days: 4 emails, 1 LinkedIn','PZ Westkust case study',True),
     ('Provider-owned dock networks','Fire, police','5 steps over 22 days: 4 emails, 1 LinkedIn','BFKL case study',False),
     ('National police roll-outs','National police','5 steps over 22 days: 4 emails, 1 LinkedIn',none('No resource yet'),False)]
def pbcard(n,f_,steps,att,rec,selected=False):
    return f'''<label style="display: grid; grid-template-columns: 22px minmax(0, 1fr) auto; gap: 12px; padding: 14px 16px; border: 1px solid {INK if selected else LINE}; border-radius: 10px; background: #FFFFFF; align-items: start"><input type="radio" name="pb" {"checked" if selected else ""} style="accent-color: {INK}; margin-top: 4px"><span style="display: flex; flex-direction: column; gap: 4px"><span style="display: flex; gap: 8px; align-items: center"><b style="font-weight: 600">{n}</b>{f'<span style="{TAG}">Recommended for this audience</span>' if rec else ''}</span><span style="{SMALL}">For {f_} · {steps}</span><span style="font-size: 14px">Attachment: {att}</span></span><a href="K_PlaybookEdit.dc.html" style="font-size: 13px">Preview</a></label>'''
main2=f'''<section style="flex: 1 1 560px; min-width: 0; display: flex; flex-direction: column; gap: 14px">
  <h2 style="{H2}">Step 2: Playbook</h2>
  <p style="margin: 0; {MUTED}">Choose what this campaign sends. The playbook holds the steps, the waits between them, the emails and the attachments. To change those, edit the playbook; every campaign using it gets the new version.</p>
  {"".join(pbcard(*p, selected=(i==0)) for i,p in enumerate(PBS))}
  <a href="K_PlaybookEdit.dc.html" style="font-size: 14px">Create a new playbook</a>
</section>'''
c=f'<header style="display: flex; justify-content: space-between; align-items: flex-end; gap: 24px; flex-wrap: wrap"><div style="display: flex; flex-direction: column; gap: 8px"><h1 style="{H1}">New campaign</h1><span style="{MUTED}">A campaign sends one playbook to a list of contacts. The playbook decides what is sent; the campaign decides to whom and when.</span></div><a href="K_Outreach.dc.html" style="{LINKBTN}">Cancel</a></header>'+stepper(1)+f'<div style="display: flex; flex-wrap: wrap; gap: 32px; align-items: flex-start">{main2}{summary.replace("Next: Playbook","Next: Schedule").replace("K_CampaignNew2.dc.html","K_CampaignNew.dc.html")}</div>'
write('K_CampaignNew2', screen('New campaign: playbook','Outreach',[('Outreach','K_Outreach'),('New campaign',None)],c,1250))

# ----- Playbooks -----
PB=[('Small buys under the limits','Local police','1','v1','6 Nov 2026'),('Provider-owned dock networks','Fire, police','0','v1','6 Nov 2026'),('Fire services went first','Fire and rescue','1','v1','6 Nov 2026'),('National police roll-outs','National police','1','v1','6 Nov 2026'),('Frameworks decide who can sell','National police','0','v1','6 Nov 2026'),('Chinese-hardware policies','All','0','v1','6 Nov 2026'),('Hand-flown DJI fleets come first','Police','0','v1','6 Nov 2026'),('Ports and regions buy on their own','Ports, regions','0','v1','6 Nov 2026')]
prow=[[L(n,'K_PlaybookEdit'),f_,u,v,d,btn('Edit',link='K_PlaybookEdit')] for n,f_,u,v,d in PB]
c=page_header('Outreach','Campaigns, the playbooks they follow and the resources they send. Sending runs in lemlist.',f'<a href="K_PlaybookEdit.dc.html" style="{PRIMARY}; display: flex; align-items: center; text-decoration: none">New playbook</a>')+tabs(OT,'Playbooks')+\
  f'<p style="margin: 0; {MUTED}; max-width: 760px">A playbook is a reusable email sequence: its steps and what each email says. Campaigns use playbooks to send to contacts. Editing a playbook saves a new version.</p>'+\
  table(['Playbook','For','Used by campaigns','Version','Updated',''],prow,select=False,minw=880,total='8 playbooks, from the Europe leads report')
write('K_OutPlaybooks', screen('Playbooks','Outreach',[('Outreach','K_Outreach'),('Playbooks',None)],c,1250))

# ----- Playbook editor -----
chip=lambda t: f'<span style="display: inline-block; padding: 0 6px; border-radius: 4px; background: #E8ECF6; color: #3B5BA9; font-size: 13px; line-height: 20px">{t}</span>'
STEPS2=[('1','Email','Day 1','Your dock test, zone-wide',True),('w','Wait','3 days','',False),('2','LinkedIn','Day 4','Connection request',False),('w','Wait','4 days','',False),('3','Email','Day 8','What a three-month test showed elsewhere',False),('w','Wait','7 days','',False),('4','Email','Day 15','20 minutes at the next event?',False),('w','Wait','7 days','',False),('5','Email','Day 22','Closing the loop',False)]
def step(n,kind,day,subj,sel_):
    if n=='w': return f'<div style="display: flex; gap: 10px; align-items: center; padding: 4px 0 4px 14px; {SMALL}"><span style="width: 1.5px; height: 20px; background: {LINE}"></span>Wait {day}</div>'
    return f'<div style="display: flex; flex-direction: column; gap: 2px; padding: 10px 12px; border: 1px solid {INK if sel_ else LINE}; border-radius: 8px; background: #FFFFFF"><span style="display: flex; justify-content: space-between; {SMALL}"><span>Step {n} · {kind}</span><span>{day}</span></span><span style="font-weight: 600; font-size: 14px">{subj}</span></div>'
steplist=f'<aside style="flex: 0 0 260px; display: flex; flex-direction: column; gap: 4px"><span style="{SMALL}; padding-bottom: 4px">Steps</span>{"".join(step(*x) for x in STEPS2)}<button style="{BTN}; margin-top: 8px">Add step</button></aside>'
body_html=f'''{chip("First name")}, {chip("Opening line")}<br><br>{chip("Why now")}<br><br>We help {chip("Country")} {chip("Agency type")} run several docks from one view, with their own pilots and their own video. Would 20 minutes in the coming weeks be useful?<br><br>{chip("Sender name")}'''
editor=f'''<section style="flex: 1 1 420px; min-width: 0; display: flex; flex-direction: column; gap: 14px">
  <div style="display: flex; justify-content: space-between; align-items: baseline"><span style="font-weight: 600">Step 1 · Email · Day 1</span><button style="{LINKBTN}; font-size: 13px; color: {MUT}">Delete step</button></div>
  {field('Subject', f'<input value="Your dock test, zone-wide" style="{ctl}">')}
  <div style="display: flex; flex-direction: column; gap: 6px"><span style="font-weight: 600">Body</span>
    <div style="display: flex; gap: 8px; padding: 6px 8px; border: 1px solid {LINE}; border-bottom: 0; border-radius: 8px 8px 0 0; background: {FILL}; {SMALL}"><b>B</b><i>I</i><u>U</u><span>Link</span><span style="margin-left: auto">Insert variable ▾</span></div>
    <div style="min-height: 180px; padding: 12px; border: 1px solid {LINE}; border-radius: 0 0 8px 8px; background: #FFFFFF; font-size: 15px; line-height: 24px">{body_html}</div>
    <span style="{SMALL}">Blue fields are filled per contact. “Opening line” and “Why now” are written by the agent from the account and approved before sending.</span></div>
  <div style="display: flex; flex-direction: column; gap: 8px"><span style="font-weight: 600">Attachments</span>
    <div style="display: flex; flex-direction: column; gap: 6px">
      <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 12px; border: 1px solid {LINE}; border-radius: 8px; background: #FFFFFF; font-size: 14px"><span><b style="font-weight: 600">PZ Westkust case study</b> · latest version</span><button style="{LINKBTN}; font-size: 13px; color: {MUT}">Remove</button></div>
      <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 12px; border: 1px solid {LINE}; border-radius: 8px; background: #FFFFFF; font-size: 14px"><span><b style="font-weight: 600">BFKL case study</b> · latest version</span><button style="{LINKBTN}; font-size: 13px; color: {MUT}">Remove</button></div>
    </div>
    <div style="display: flex; gap: 16px; align-items: center; flex-wrap: wrap"><button style="{BTN}; height: 32px; font-size: 13px">Add attachment</button><label style="display: flex; gap: 6px; align-items: center; font-size: 14px"><input type="checkbox" checked style="{SEL}">Send as links, not files</label></div>
    <span style="{SMALL}">Add as many as you need. Links are recommended: file attachments in a first email are more likely to land in spam, and links let you see who opened them.</span></div>
</section>'''
preview=f'''<section style="flex: 1 1 320px; min-width: 0; display: flex; flex-direction: column; gap: 10px">
  <div style="display: flex; justify-content: space-between; align-items: baseline"><span style="font-weight: 600">Preview</span>{sel(['Bart Ramaekers, Police zone CARMA','Simon Bachelor, British Transport Police']).replace('width: 100%','width: 240px')}</div>
  <div style="padding: 16px; border: 1px solid {LINE}; border-radius: 8px; background: #FFFFFF; display: flex; flex-direction: column; gap: 10px; font-size: 14px; line-height: 22px">
    <span style="{SMALL}">To: Bart Ramaekers · Subject: Your dock test, zone-wide</span>
    <span>Bart, congratulations on ten years of the PLOT course.</span>
    <span>Your 2025 report says the Port of Limburg station is running, and talks about taking it across the zone.</span>
    <span>We help Belgian local police run several docks from one view, with their own pilots and their own video. Would 20 minutes in the coming weeks be useful?</span>
    <span style="{SMALL}">Links: PZ Westkust case study · BFKL case study</span></div>
  <span style="{SMALL}">Bart has no email on file yet, so this contact cannot be sent until one is found.</span>
</section>'''
c=f'''<header style="display: flex; justify-content: space-between; align-items: flex-end; gap: 24px; flex-wrap: wrap"><div style="display: flex; flex-direction: column; gap: 8px"><h1 style="{H1}">Small buys under the limits</h1><span style="{MUTED}">Playbook for local police · 5 steps over 22 days · version 1 · used by 1 campaign. A playbook sets what is sent and in what order; who receives it and the sending hours are set on each campaign.</span></div><div style="display: flex; gap: 8px"><button style="{BTN}">Send test email</button><button style="{PRIMARY}">Save as new version</button></div></header>
<div style="display: flex; flex-wrap: wrap; gap: 32px; align-items: flex-start">{steplist}{editor}{preview}</div>'''+\
  collapsible('Talking points','For calls and meetings, not sent by email',simple_table(['','Text'],[['Situation','A Belgian zone can buy up to €30,000 on an accepted invoice.'],['Question to ask','What would a three-month dock test need to show for your board to fund the next step?'],['Proof','CARMA’s DJI dock rental cost €10,460.90 including VAT.']],760))+\
  collapsible('Version history','1 version',simple_table(['Version','Saved','By','Change'],[['v1','6 Nov 2026','Bhim','Created from the Europe leads report']],620))
write('K_PlaybookEdit', screen('Edit playbook','Outreach',[('Outreach','K_Outreach'),('Playbooks','K_OutPlaybooks'),('Small buys under the limits',None)],c,1500))

# ----- Resources -----
def rcard(title, kind, who, metric, used, state):
    thumb=f'<div style="height: 120px; border-radius: 8px; background: {FILL}; display: flex; align-items: center; justify-content: center; {SMALL}">{"PDF preview" if state=="ok" else "No file yet"}</div>'
    acts=(btn('Preview')+' '+btn('Upload new version')) if state=='ok' else btn('Upload file',True)
    return f'''<article style="display: flex; flex-direction: column; gap: 10px; padding: 14px; border: 1px solid {LINE}; border-radius: 12px; background: #FFFFFF">{thumb}
      <div style="display: flex; flex-direction: column; gap: 2px"><span style="font-weight: 600">{title}</span><span style="{SMALL}">{kind}</span></div>
      <div style="display: grid; grid-template-columns: 90px minmax(0, 1fr); gap: 4px 10px; font-size: 13px"><span style="color: {MUT}">For</span><span>{who}</span><span style="color: {MUT}">Key result</span><span>{metric}</span><span style="color: {MUT}">Used in</span><span>{used}</span><span style="color: {MUT}">Version</span><span>{"v1" if state=="ok" else none("No file uploaded")}</span></div>
      <div style="display: flex; gap: 6px; flex-wrap: wrap">{acts}</div></article>'''
match=[['Local police, Belgium','PZ Westkust case study','Own pilots, own video, coverage per dock','<b style="font-weight: 600">Assigned</b>'],
       ['Fire and rescue','BFKL case study','Time to first image at a fire','<b style="font-weight: 600">Assigned</b>'],
       ['National police',none('None yet'),none('To decide'),none('Missing')],
       ['Search and rescue',none('None yet'),none('To decide'),none('Missing')]]
cards=f'<div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 16px">'+\
  rcard('PZ Westkust case study','Case study, PDF','Local police, Belgium','Own pilots, own video, coverage per dock','Belgian police, first contact','new')+\
  rcard('BFKL case study','Case study, PDF','Fire and rescue','Time to first image at a fire','Fire and rescue, first contact','new')+\
  f'''<article style="display: flex; flex-direction: column; gap: 10px; align-items: flex-start; justify-content: center; padding: 14px; border: 1px dashed #C9CBCF; border-radius: 12px; min-height: 280px"><span style="font-weight: 600">Missing: national police</span><span style="{MUTED}; font-size: 14px">The National police campaign can’t start without one.</span>{btn('Add resource',True)}</article>'''+'</div>'
c=page_header('Outreach','Campaigns, the playbooks they follow and the resources they send. Sending runs in lemlist.',f'<button style="{PRIMARY}">Add resource</button>')+tabs(OT,'Resources')+\
  f'<section style="display: flex; flex-direction: column; gap: 10px"><h2 style="{H2}">Resource by audience</h2><p style="margin: 0; {MUTED}; max-width: 780px">The main case study each audience receives. Pick one from an agency similar to theirs; any email can add more.</p>'+\
  simple_table(['Audience','Resource','Key result','Status'],match,820)+'</section>'+\
  f'<section style="display: flex; flex-direction: column; gap: 12px; padding-top: 24px; border-top: 1px solid {LINE}"><div style="display: flex; justify-content: space-between; align-items: baseline"><h2 style="{H2}">Library</h2><span style="{SMALL}">Upload a new version and campaigns set to “latest version” send it from their next email</span></div>'+\
  filter_controls([('Agency type',['All','Local police','Fire and rescue','National police','Search and rescue']),('Country',['All countries','Belgium','Other']),('Type',['All types','Case study','One-pager'])],'Resource name')+cards+'</section>'
write('K_OutResources', screen('Resources','Outreach',[('Outreach','K_Outreach'),('Resources',None)],c,1600))

# ===== CHAMPIONS =====
CH=[('Christiaan De Ridder','Police zone Westkust','Deputy chief','Champion','Jul 2026','NestGen 2026'),('Bart Ramaekers','Police zone CARMA','Drone specialist','Champion','Oct 2026','NestGen 2026'),('Sébastien Joris','Federal Police Liège','Coordinating director','Champion','May 2025','None known'),('Marc Vanden Bussche','Police zone Westkust','Chair, police college','Champion','2026','None known'),('Dimitry Van Damme','PZ Blankenberge-Zuienkerke','Korpschef','Champion','Aug 2026','None known'),('Patrice De Mets','PZ Geraardsbergen-Lierde','Korpschef','Champion','Jun 2026','None known'),('Simon Bachelor','British Transport Police','Head of drones programme','Not assessed','2026','None known'),('Geert Verheyen','Police zone CARMA','Korpschef','Decision maker','<b style="font-weight: 600">2024</b>','None known')]
rows=[[f'<b style="font-weight: 600">{n}</b>'+sub(r),L(a,'K_AccBTP' if 'Transport' in a else 'K_AccOverview',False),s,d,(f'<b style="font-weight: 600">{e}</b>' if e!='None known' else none(e)),none('Not found')] for n,a,r,s,d,e in CH]
c=page_header('Champions','76 champions at 137 accounts. Every name opens its lead’s Kundli. Nobody has a verified email yet.',f'<button style="{BTN}">Find emails</button>')+\
  filterbar(['Champions, 76','Decision makers','At an event soon, 2','Role older than 12 months','All, 190'],0,['Country'],'Search people')+\
  table(['Champion','Lead','Status','Role last seen','Next event','Email'],rows,select=False,minw=900,total='1–8 of 76')
write('K_Contacts', screen('Champions','Champions',[('Champions',None)],c,1150))

print('pages ok')
