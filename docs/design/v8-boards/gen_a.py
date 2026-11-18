# V8 boards, group a: Dashboard, Pending review, Signals, Ask, Leads, Accounts, the Belgian Federal Police record, Kundli, Review queue.
# One function per screen, as in gen7.py. Content copied from the screenshots in $S/all/*.jpg (17 Nov 2026).
import sys, os, json
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from kit8 import *

OUT = os.path.join(HERE, '..', 'canvas8', 'project')
os.makedirs(OUT, exist_ok=True)
HF = os.path.join(HERE, 'heights_a.json')  # own copy: heights.json is shared by every group
MEASURED = json.load(open(HF)) if os.path.exists(HF) else {}
SIZES = {}

def H(name, guess):
    """Board height: the measured height rounded up to the next 10, else a guess."""
    m = MEASURED.get(name + '.dc.html')
    return ((m + 9) // 10) * 10 if m else guess

def put(name, title, active, crumbs, body, guess, drawer_=None, sub_active=None):
    h = H(name, guess)
    write(os.path.join(OUT, name + '.dc.html'), screen(title, active, crumbs, body, h, drawer_, sub_active))
    SIZES[name] = h

# ---- small blocks of this group (kit style: inline styles, kit tokens only) ----
def lst(items):
    """Rows inside a card: items = [(title_html, sub_text)]."""
    return ''.join(f'<div style="display: flex; flex-direction: column; gap: 2px; padding: 10px 0; border-bottom: 1px solid {LINE}">{t}{sub(s) if s else ""}</div>' for t, s in items)

def foot_links(*links):
    return f'<div style="margin-top: auto; display: flex; flex-direction: column; gap: 0">{"".join(links)}</div>'

def tl(text, f):
    return f'<a class="tb" href="{f}.dc.html">{text}</a>'

def ev(text, kind):
    """Evidence line under a row: coloured dot + the code-written words, small."""
    return f'<div class="lb" style="margin-top: 4px">{dot(text, kind)}</div>'

def hw(t, w=90):
    """A header that may wrap (kit headers are nowrap) so narrow record-page tables fit their column."""
    return f'<span style="display: inline-block; white-space: normal; max-width: {w}px">{t}</span>'

def count(n): return f'<span class="lb n">{n}</span>'

def stage_rail(stages, reached):
    """Dock stage rail: reached stages in the navy-to-blue ramp (latest darkest), the rest in fill."""
    ramp = list(reversed(SEQ[:reached]))
    cells = ''
    for i, s in enumerate(stages):
        c = ramp[i] if i < reached else FILL
        cells += f'<div style="flex: 1 1 0; display: flex; flex-direction: column; gap: 6px"><div style="height: 8px; border-radius: 4px; background: {c}"></div><span class="lb"{" style=\"color: " + INK + "; font-weight: 500\"" if i == reached - 1 else ""}>{s}</span></div>'
    return f'<div role="img" aria-label="Dock stage: {stages[reached - 1]}" style="display: flex; gap: 8px">{cells}</div>'

# ======================= 1. Dashboard =======================
def dashboard():
    name = 'V8_Dashboard'
    body = page_header('Dashboard', 'Europe, facts accepted up to 12 Nov 2026, tiers and stages updated 10 Nov 2026, 13:27')
    body += '<p style="margin: -16px 0 0; font-size: 20px; line-height: 28px">No MQL yet. Eight accounts miss only a champion, and nine signals need action this week.</p>'
    body += grid([stat('MQLs', '0', 'Accounts ready to hand to sales', 'leads'),
                  stat('One step from qualified', '8', 'All eight miss only a champion', 'contacts'),
                  stat('Priority signals', '9', 'New facts to act on this week', 'signals'),
                  stat('Open dock tenders', '4', 'Public tenders with no winner yet', 'accounts')], 4)
    docks = card('<span class="lb" style="margin-top: -8px">Verified and not yet verified</span>' + bars([('United Kingdom', 4), ('Norway', 3), ('Poland', 3), ('Belgium', 2), ('Germany', 2)], 'markets'),
                 title='Accounts with known DJI Docks', tone='markets', action=tl('All markets', 'V8_Markets'))
    weeks = card('<span class="lb" style="margin-top: -8px">80 reviewed in the last 12 weeks</span>' + columns_chart([2, 0, 2, 2, 2, 3, 3, 3, 0, 54, 9, 0],
                 ['31 Aug', '', '14 Sept', '', '28 Sept', '', '12 Oct', '', '26 Oct', '', '9 Nov', '16 Nov'], 'signals', 200),
                 title='Signals by week', tone='signals', action=tl('All signals', 'V8_Signals'))
    body += f'<div style="display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 3fr); gap: 16px">{docks}{weeks}</div>'
    pr = [
     ('Bohemian Switzerland National Park Administration', 'Czechia', 'Bohemian Switzerland National Park Administration has DJI Dock docks.', 'The page from November 2026 says the administration has DJI Dock technology, making it a lead candidate for Secura\'s DJI Dock offering.', 'Verified, 2 sources, 6 Nov 2026'),
     ('Cambridgeshire Constabulary', 'United Kingdom', 'Cambridgeshire Constabulary has DJI M4TD docks.', 'Not written yet', 'Verified, 1 source, 5 Nov 2026'),
     ('Midt-Norge 110 Emergency Centre', 'Norway', 'Midt-Norge 110 Emergency Centre has DJI Dock 3 docks.', 'Midt-Norge 110 Emergency Centre already has DJI Dock 3 docks, making it a lead candidate for Secura to engage about its drone-response operations.', 'Verified, 2 sources, 5 Nov 2026'),
     ('Calabria Region', 'Italy', 'Calabria Region has DJI Matrice 3DT docks at sull\'intera regione.', 'A page from October 2026 says Calabria Region has DJI Matrice 3DT docks across the region, making it a lead candidate for Secura to engage on its existing DJI dock deployment. A page from November 2026 says the region is buying drones through a tender, indicating a buying window.', 'Verified, 3 sources, 19 Oct 2026'),
     ('British Transport Police', 'United Kingdom', 'British Transport Police has DJI Dock 3 docks.', 'British Transport Police already has a DJI drone-in-a-box system, making it a lead candidate for Secura\'s DJI Dock offering rather than a new deployment prospect.', 'Verified, 5 sources, 26 Jul 2026'),
    ]
    rows = [[L(a, 'V8_Accounts') + sub(c), tag('New dock', 'signals'), w + ailine(why) + ev(s, 'verified'), '<div style="text-align: right"><button class="btn">Review suggestions</button></div>'] for a, c, w, why, s in pr]
    body += table(['Account', 'Type', 'What happened', '<span style="display: block; text-align: right">Next best action</span>'], rows, title=prio('Priority'), tone='signals', sub='9 signals to act on this week', action=tl('All signals', 'V8_Signals'), minw=900)
    leads = card(lst([(L('British Transport Police', 'V8_Accounts'), 'Tier 1 · missing a champion'), (L('Bodzanowice Volunteer Fire Brigade', 'V8_Accounts'), 'Tier 2 · missing a champion'),
                      (L('Calabria Region', 'V8_Accounts'), 'Tier 2 · missing a champion'), (L('Police zone Westkust (5461)', 'V8_Accounts'), 'Tier 2 · missing a champion'),
                      (L('Cambridgeshire Constabulary', 'V8_Accounts'), 'Tier 2 · missing a champion')]) + foot_links(tl('All leads', 'V8_Leads')),
                 title='Leads one step away', tone='leads', action=count(8))
    pend = card(lst([(L('Norwegian Police Service', 'V8_Accounts'), '6 items'), (L('Belgian Federal Police', 'V8_AccOverview'), '4 items'),
                     (L('Calabria Region', 'V8_Accounts'), '3 items'), (L('British Transport Police', 'V8_Accounts'), '2 items')])
                + '<span class="lb">Added automatically. Keep or undo on each account.</span>'
                + foot_links(tl('All pending review', 'V8_PendingReview'), tl('Open Review queue', 'V8_Review'), '<span class="lb">7,425 AI suggestions, 2,989 names to match and 142 processing errors.</span>'),
                title='Pending review', tone='review', action=count(7))
    eds = card(lst([(L('Police Drone Expo xcbqxgdvvh 2026', 'V8_Events'), '2026. Go/No-Go not decided.'), (L('Police Drone Expo qpqkvjmfms 2026', 'V8_Events'), '2026. Go/No-Go not decided.'),
                    (L('Milipol Qatar 2026', 'V8_Events'), 'Doha, 2026. Go/No-Go not decided.'), (L('Infopol Xpo 2028', 'V8_Events'), 'Kortrijk, 25 Apr 2028. Go/No-Go not decided.')]) + foot_links(tl('All events', 'V8_Events')),
               title='Upcoming editions', tone='events', action=count(4))
    kun = card('<span class="lb">0 ready, 41 changed since. 3 Tier 1–2 accounts with a DJI dock have none.</span>'
               + lst([(L('British Transport Police', 'V8_Accounts'), '14 records changed since'), (L('Police zone CARMA (5909)', 'V8_Accounts'), '13 records changed since'),
                      (L('Belgian Federal Police', 'V8_Kundli'), '11 records changed since'), (L('Rijkswaterstaat (Directorate-General for Public Works and Water Management)', 'V8_Accounts'), '9 records changed since'),
                      (L('Calabria Region', 'V8_Accounts'), '7 records changed since')]) + foot_links(tl('All accounts', 'V8_Accounts')),
               title='Kundlis', tone='accounts')
    body += f'<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 16px; align-items: stretch">{leads}{pend}{eds}{kun}</div>'
    put(name, 'Dashboard', 'Dashboard', [('Dashboard', None)], body, 2300)

# ======================= 2. Pending review (new) =======================
PENDING = [
 ('Norwegian Police Service', 'V8_Accounts', 'Norway', 6, '16 Nov 2026', ['Fact', 'Contact status', 'Lead']),
 ('Belgian Federal Police', 'V8_AccOverview', 'Belgium', 4, '17 Nov 2026', ['Fact', 'Contact status', 'Email', 'Lead']),
 ('Calabria Region', 'V8_Accounts', 'Italy', 3, '17 Nov 2026', ['Fact', 'Contact status']),
 ('British Transport Police', 'V8_Accounts', 'United Kingdom', 2, '16 Nov 2026', ['Fact', 'Email']),
 ('Cambridgeshire Constabulary', 'V8_Accounts', 'United Kingdom', 2, '17 Nov 2026', ['Fact']),
 ('Midt-Norge 110 Emergency Centre', 'V8_Accounts', 'Norway', 1, '16 Nov 2026', ['Contact status']),
 ('Bohemian Switzerland National Park Administration', 'V8_Accounts', 'Czechia', 1, '17 Nov 2026', ['Fact']),
]
KIND_TONE = {'Fact': 'accounts', 'Contact status': 'leads', 'Email': 'contacts', 'Lead': 'leads'}

def pending_review():
    name = 'V8_PendingReview'
    body = page_header('Pending review', 'Accounts with items added automatically that nobody has kept or undone yet.')
    rows = [[L(a, f), c, f'<span class="n">{n}</span>', f'<span class="n" style="white-space: nowrap">{d}</span>',
             '<div style="display: flex; gap: 6px; flex-wrap: wrap">' + ''.join(tag(k, KIND_TONE[k]) for k in inc) + '</div>',
             f'<div style="display: flex; gap: 16px; align-items: center; justify-content: flex-end"><a class="btn" href="{f}.dc.html">Open account</a><button class="tb">Keep all</button></div>']
            for a, f, c, n, d, inc in PENDING]
    body += table(['Account', 'Country', 'Items', 'Added', 'Includes', ''], rows, title='Accounts', tone='accounts', sub=f'{len(PENDING)} accounts, {sum(p[3] for p in PENDING)} items', right=(2,), minw=980,
                  foot='7 accounts, most items first', howto='Each account lists what the Auto-accept job added from its runs. Open the account to keep or undo each item. Undo reverses everything the batch did, including the MQL. A person\'s Keep or Undo is final.')
    put(name, 'Pending review', None, [('Dashboard', 'V8_Dashboard'), ('Pending review', None)], body, 1000)

# ======================= 3–4. Signals and the signal drawer =======================
SIG = [
 ('11 Nov 2026', 'Money', 'Forestry and Land Scotland', 'Forestry and Land Scotland published a tender: Drone Training, Support &amp; Maintenance.', 'Verified, 1 source', 'verified', False),
 ('11 Nov 2026', 'New dock', 'Thames Valley Police', 'Thames Valley Police has a IDI Automated Deployment System dock at temporary heliport set up for the festival within a temporary restricted area (vendor unknown).', 'Likely, 1 source', 'likely', False),
 ('11 Nov 2026', 'New dock', 'Hampshire Constabulary', 'Hampshire Constabulary has a IDI Automated Deployment System dock at temporary heliport set up for the festival within a temporary restricted area (vendor unknown).', 'Likely, 1 source', 'likely', False),
 ('10 Nov 2026', 'Money', 'Croatian Mountain Rescue Service', 'Croatian Mountain Rescue Service published a tender: Nabava opreme i softwera bespilotnih sustava.', 'Verified, 3 sources', 'verified', False),
 ('10 Nov 2026', 'New dock', 'Bodzanowice Volunteer Fire Brigade', 'Bodzanowice Volunteer Fire Brigade has a DOCK-3 dock (vendor unknown).', 'Likely, 1 source', 'likely', False),
 ('10 Nov 2026', 'Money', 'Sant Josep de sa Talaia Town Council', 'Sant Josep de sa Talaia Town Council published a tender: Suministro, instalación y puesta en funcionamiento de un ecosistema de vigilancia aérea mediante drones integrados con la Policia Local de Sant Josep de sa Talaia..', 'Verified, 2 sources', 'verified', False),
 ('10 Nov 2026', 'Money', 'Tatra Volunteer Mountain Rescue', 'Tatra Volunteer Mountain Rescue published a tender: „Przegląd główny, remont i modernizacja śmigłowca ratowniczego TOPR (etap I) - II postępowanie”.', 'Likely, 1 source', 'likely', False),
 ('10 Nov 2026', 'Money', 'Tatra Volunteer Mountain Rescue', 'Tatra Volunteer Mountain Rescue has drone funding from Wykonywanie zadań z zakresu ratownictwa górskiego określonych w ustawie o bezpieczeństwie i ratownictwie w górach i na zorganizowanych terenach narciarskich.', 'Likely, 1 source', 'likely', False),
 ('9 Nov 2026', 'New dock', 'Municipality of Breda', 'Municipality of Breda has a dock at bedrijventerrein Hazeldonk (vendor unknown).', 'Likely, 1 source', 'likely', False),
 ('6 Nov 2026', 'Money', 'Moldsilva Agency', 'Moldsilva Agency published a tender: Achiziționarea aeronave fără pilot (drone) agricole și de inspectare.', 'Verified, 1 source', 'verified', False),
 ('6 Nov 2026', 'Money', 'Kosovo Police', 'Kosovo Police published a tender: FURNIZIM ME DRONA EMERGJENT EKSTREM.', 'Verified, 1 source', 'verified', False),
 ('6 Nov 2026', 'Money', 'General Police Inspectorate', 'General Police Inspectorate published a tender: Aparat de zbor fără pilot (dronă).', 'Verified, 1 source', 'verified', False),
 ('6 Nov 2026', 'Money', 'Lancashire Fire and Rescue Service', 'Lancashire Fire and Rescue Service published a tender: Supply of Heavy Lift Uncrewed Aircraft Systems (UAS) Drones.', 'Verified, 1 source', 'verified', False),
 ('6 Nov 2026', 'Money', 'Ministry of Interior of Montenegro', 'Ministry of Interior of Montenegro published a tender: Nabavka dronova.', 'Verified, 1 source', 'verified', False),
 ('6 Nov 2026', 'Money', 'Zurich Cantonal Police', 'Zurich Cantonal Police published a tender: Drohnen.', 'Likely, 1 source', 'likely', False),
 ('6 Nov 2026', 'New dock', 'Bohemian Switzerland National Park Administration', 'Bohemian Switzerland National Park Administration has DJI Dock docks.', 'Verified, 2 sources', 'verified', True),
 ('5 Nov 2026', 'New dock', 'Safety Region Twente', 'Safety Region Twente has a ‘drone in de box’ dock (vendor unknown).', 'Likely, 1 source', 'likely', False),
 ('5 Nov 2026', 'Money', 'Alcoi City Council', 'Alcoi City Council has drone funding from Acciones Complementarias de impulso y fortalecimiento de la innovación.', 'Single weak source, 1 source', 'weak', False),
 ('5 Nov 2026', 'New dock', 'Cambridgeshire Constabulary', 'Cambridgeshire Constabulary has DJI M4TD docks.', 'Verified, 1 source', 'verified', True),
 ('5 Nov 2026', 'Money', 'Devon &amp; Cornwall Police', 'Devon &amp; Cornwall Police published a tender: Supply of Fixed Wing Drone.', 'Verified, 1 source', 'verified', False),
 ('5 Nov 2026', 'Money', 'Finnmark County Municipality', 'Finnmark County Municipality has drone funding from DIGI2030.', 'Verified, 2 sources', 'verified', False),
 ('5 Nov 2026', 'Money', 'Maine-et-Loire Fire and Rescue Service', 'Maine-et-Loire Fire and Rescue Service has drone funding from pacte capacitaire et du fonds vert.', 'Likely, 1 source', 'likely', False),
 ('5 Nov 2026', 'Money', 'Osijek Public Fire Brigade', 'Osijek Public Fire Brigade published a tender: Dokumentacija o nabavi bespilotna letjelica – dron 08.07.2025..', 'Verified, 1 source', 'verified', False),
]
SIG_VIEWS = [('All', '231'), ('Priority', '9'), ('Money', '159'), ('Bids', '1'), ('New dock', '40'), ('Competitor', '7'), ('Waivers (permissions)', '9'), ('Check needed', '1')]
TYPE_HELP = help_('Set by a rule from the fact type: Money, Bids, New dock, Competitor, Waivers (permissions), Check needed.')

def signals_body(rows_, minw=980):
    body = page_header('Signals', '231 signals in the last 15 months, newest first. Accepted facts and official records raise a signal; a record not yet matched or reviewed says Pending review.', '<button class="btn">Export</button>')
    body += views([f'{n} · {c}' for n, c in SIG_VIEWS])
    body += filters(['Type', 'Country', 'Agency type', 'Account', 'Review state'])
    rows = [[f'<span class="n" style="white-space: nowrap">{d}</span>', tag(t, 'signals'), L(a, 'V8_Accounts') + (f'<div style="margin-top: 4px">{prio()}</div>' if p else ''), w, dot(e, k)] for d, t, a, w, e, k, p in rows_]
    body += table(['Date', 'Type ' + TYPE_HELP, 'Account', 'What changed', 'Evidence'], rows, title='Signals', tone='signals', sub='231', minw=minw,
                  foot=f'1–{len(rows_)} of 231, newest first, undated last')
    return body

def signals():
    put('V8_Signals', 'Signals', 'Signals', [('Signals', None)], signals_body(SIG), 3200)

def signals_drawer():
    d, t, a, w, e, k, p = SIG[15]
    dr = drawer('Signal', a, 'Priority', True,
                [('Date', d), ('Type', tag(t, 'signals')), ('Account', L(a, 'V8_Accounts', False)), ('Country', 'Czechia'), ('Agency type', 'Environment agency'), ('Review state', 'Reviewed'), ('Evidence', dot(e, k))],
                '<button class="btn">Review suggestions</button>', 'V8_Accounts',
                f'<div style="display: flex; flex-direction: column; gap: 8px"><h3>What changed</h3><span>{w}</span>{ailine("The page from November 2026 says the administration has DJI Dock technology, making it a lead candidate for Secura&#39;s DJI Dock offering.")}<a class="tb" href="#">Quote and source</a></div>')
    put('V8_SignalsDrawer', 'Signals · signal', 'Signals', [('Signals', None)], signals_body(SIG[:16], 0), 2200, dr)

# ======================= 5. Ask (the Researcher) =======================
def ask():
    name = 'V8_Ask'
    body = page_header('Researcher', '', '<button class="btn">New conversation</button>')
    convs = card('<span class="lb">Your conversations will be listed here.</span>', title='Conversations', tone='ask')
    chips = ''.join(f'<button class="btn">{q}</button>' for q in ['What is waiting in my Inbox?', 'Find public-safety agencies with drone programmes in Norway', 'Which accounts are closest to being a lead?', 'Plan a discovery for the Nordics'])
    main = f'''<section class="card" style="padding: 24px; gap: 16px; min-height: 620px">
<h2 style="display: inline-flex; align-items: center; gap: 8px">{icon_tile('ask')}Ask the Researcher</h2>
<p style="margin: 0" class="mu">It answers from everything we hold, in any language, and can search the radar's sources for new pages when you approve. Adding accounts, approving suggestions or starting runs always waits for your approval.</p>
<div style="display: flex; flex-wrap: wrap; gap: 8px">{chips}</div>
<span class="lb">Enter sends, Shift+Enter starts a new line. Press ⌘J (Ctrl+J) on any page to open the Researcher next to it.</span>
<div style="margin-top: auto; border-top: 1px solid {LINE}; padding-top: 16px; display: flex; flex-direction: column; gap: 8px">
<label style="align-self: flex-end; display: inline-flex; align-items: center; gap: 10px; min-height: 44px"><input type="checkbox" style="width: 16px; height: 16px; accent-color: {BRAND}">Auto-approve radar searches</label>
<form style="display: flex; gap: 12px; align-items: flex-end"><label style="flex: 1 1 auto; display: flex; flex-direction: column; gap: 4px"><span class="lb">Ask the Researcher</span><textarea class="sel" rows="3" placeholder="An account, a region, a page…" style="width: 100%; padding: 10px 12px; resize: vertical"></textarea></label><button class="pri">Send</button></form>
</div></section>'''
    body += f'<div style="display: flex; flex-wrap: wrap; gap: 24px; align-items: flex-start"><div style="flex: 1 1 260px; min-width: 0">{convs}</div><div style="flex: 3 1 620px; min-width: 0">{main}</div></div>'
    put(name, 'Ask', 'Ask', [('Ask', None)], body, 1000)

# ======================= 6. Leads =======================
def leads():
    name = 'V8_Leads'
    tog = '<div role="tablist" class="tabl" style="display: flex"><a href="V8_Leads.dc.html" class="on" role="tab" aria-selected="true">List</a><a href="#" role="tab" aria-selected="false">Board</a></div>'
    body = page_header('Leads', 'Marketing Qualified Lead (MQL): a Verified DJI dock of its own, SCUBA Tier 1 or 2, and an approachable champion, qualified by the owner.', tog + '<button class="pri">Qualify</button>')
    body += views(['MQL · 2', 'One step away · 7', 'Candidates · 0', 'Disqualified · 0'], -1)
    body += '<p style="margin: 0">2 MQL. 7 one step away, 0 candidates.</p>'
    body += filters(['Country', 'Owner', 'SCUBA tier'], 'Account name')
    def auto(day):
        return f'<div style="display: flex; align-items: center; gap: 12px; margin-top: 2px; white-space: nowrap"><span class="lb">{AI()}Qualified automatically, {day}</span><button class="tb" style="font-size: 13px; min-height: 32px">Undo</button></div>'
    review = '<a class="tb" href="#">Review suggestions</a>'
    sales = '<span class="mu">With sales: open deal in FlytForce. Shown here for reference; sales owns the next step.</span>'
    mql = tag('MQL', 'leads')
    rows = [
     [L('Norwegian Police Service', 'V8_Accounts') + sub('National police, Norway') + auto('16 Nov 2026'), '<span style="white-space: nowrap">Tier 2 · 7</span>', dot('Verified', 'verified'), '<span class="mu">Nothing</span>', '<a class="tb" href="#">Add to outreach</a>', '<span style="white-space: nowrap">No owner</span>'],
     [L('Belgian Federal Police', 'V8_AccOverview') + sub('National police, Belgium') + auto('17 Nov 2026'), '<span style="white-space: nowrap">Tier 2 · 9</span>', dot('Verified', 'verified'), '<span class="mu">Nothing</span>', '<a class="tb" href="#">Add to outreach</a>', '<span style="white-space: nowrap">No owner</span>'],
     [L('British Transport Police', 'V8_Accounts') + sub('National police, United Kingdom'), '<span style="white-space: nowrap">Tier 1 · 12</span>', dot('Verified', 'verified'), 'A champion', review, '<span style="white-space: nowrap">No owner</span>'],
     [L('Bodzanowice Volunteer Fire Brigade', 'V8_Accounts') + sub('Fire, Poland'), '<span style="white-space: nowrap">Tier 2 · 8</span>', dot('Verified', 'verified'), 'A champion', review, '<span style="white-space: nowrap">No owner</span>'],
     [L('Calabria Region', 'V8_Accounts') + sub('Regional government, Italy'), '<span style="white-space: nowrap">Tier 2 · 8</span>', dot('Verified', 'verified'), 'A champion', review, '<span style="white-space: nowrap">No owner</span>'],
     [L('Police zone Westkust (5461)', 'V8_Accounts') + sub('Local police, Belgium'), '<span style="white-space: nowrap">Tier 2 · 8</span>', dot('Verified', 'verified'), 'A champion', sales, '<span style="white-space: nowrap">No owner</span>'],
     [L('Cambridgeshire Constabulary', 'V8_Accounts') + sub('Local police, United Kingdom'), '<span style="white-space: nowrap">Tier 2 · 7</span>', dot('Verified', 'verified'), 'A champion', review, '<span style="white-space: nowrap">No owner</span>'],
     [L('Midt-Norge 110 Emergency Centre', 'V8_Accounts') + sub('Fire, Norway'), '<span style="white-space: nowrap">Tier 2 · 7</span>', dot('Verified', 'verified'), 'A champion', review, '<span style="white-space: nowrap">No owner</span>'],
     [L('Police zone CARMA (5909)', 'V8_Accounts') + sub('Local police, Belgium'), '<span style="white-space: nowrap">Tier 2 · 7</span>', dot('Verified', 'verified'), 'A champion', sales, '<span style="white-space: nowrap">No owner</span>'],
    ]
    for r in rows[:2]: r[0] = r[0].replace('</a>', '</a> ' + mql, 1)
    body += table(['Account', 'SCUBA tier', 'Evidence', 'Missing ' + help_('What the account still needs to be an MQL.'), 'Next step ' + help_('A fixed mapping from what is missing to a screen or action.'), 'Owner'], rows,
                  title='Leads', tone='leads', sub='9', minw=1040, foot='1–9 of 9, sorted by SCUBA tier, then score',
                  howto='An approachable champion is a Champion or Decision maker with a valid work email, a role confirmed in the last 12 months, and not on the opt-out list. An MQL qualified automatically keeps its Undo until a person keeps or undoes it.')
    put(name, 'Leads', 'Leads', [('Leads', None)], body, 1500)

# ======================= 7. Accounts =======================
ACC = [
 ('British Transport Police', 'National police, United Kingdom', 'Expanded', 'Verified', 'Tier 1', '12', 'Fresh', 'Daniel Hood', 'Open', 'Review suggestions'),
 ('Swedish Police Authority', 'National police, Sweden', 'Deployed', 'Single weak source', 'Tier 1', '11', 'Fresh', 'Anton Stal', 'Generate', 'Bid/No-Bid decision'),
 ('Civil Guard', 'National police, Spain', 'Drone stage: Procurement', 'Likely', 'Tier 2', '10', 'Fresh', None, 'Generate', 'Review suggestions'),
 ('Hamburg Police', 'National police, Germany', 'Drone stage: Procurement', 'Likely', 'Tier 2', '9', 'Fresh', 'Falk Schnabel', 'Open', 'Review suggestions'),
 ('Bodzanowice Volunteer Fire Brigade', 'Fire, Poland', 'Drone stage: Procurement', 'Verified', 'Tier 2', '8', 'Fresh', None, 'Open', 'Review suggestions'),
 ('Calabria Region', 'Regional government, Italy', 'Intent', 'Verified', 'Tier 2', '8', 'Fresh', 'Gianluca Gallo', 'Open', 'Review suggestions'),
 ('Croatian Mountain Rescue Service', 'Search and rescue, Croatia', 'Pilot', 'Single weak source', 'Tier 2', '8', 'Fresh', 'Filip Biočić', 'Open', 'Review suggestions'),
 ('Metropolitan Police Service', 'Local police, United Kingdom', 'Pilot', 'Likely', 'Tier 2', '8', 'Fresh', 'Dalene Stanbrook', 'Generate', 'Review suggestions'),
 ('Police University College', 'National police, Finland', 'Pilot', 'Verified', 'Tier 2', '8', 'Ageing', 'Kimmo Himberg', 'Generate', 'Review suggestions'),
 ('Sant Josep de sa Talaia Town Council', 'Municipality, Spain', 'Deployed', 'Verified', 'Tier 2', '8', 'Fresh', 'José Antonio Granados', 'Open', 'Review suggestions'),
 ('Cambridgeshire Constabulary', 'Local police, United Kingdom', 'Drone stage: Procurement', 'Verified', 'Tier 2', '7', 'Fresh', 'Christopher Balmer', 'Generate', 'Review suggestions'),
 ('ID Vilnius', 'Municipality, Lithuania', 'Drone stage: Deployed', 'Verified', 'Tier 2', '7', 'Ageing', None, 'Generate', 'Review suggestions'),
 ('Midt-Norge 110 Emergency Centre', 'Fire, Norway', 'Intent', 'Verified', 'Tier 2', '7', 'Fresh', 'Sverre Hogstad', 'Generate', 'Review suggestions'),
 ('Norwegian Police Service', 'National police, Norway', 'Deployed', 'Verified', 'Tier 2', '7', 'Fresh', 'Jørgen Lunde Ronge', 'Generate', 'Review suggestions'),
 ('Safety Region Twente', 'Fire, Netherlands', 'Drone stage: Intent', 'Likely', 'Tier 2', '7', 'Fresh', 'Stephan Wevers', 'Generate', 'Review suggestions'),
 ('Bohemian Switzerland National Park Administration', 'Environment agency, Czechia', 'Intent', 'Verified', 'Tier 3', '6', 'Fresh', 'Tomáš Salov', 'Open', 'Review suggestions'),
 ('Brandweer Fluvia', 'Fire, Belgium', 'Expanded', 'Verified', 'Tier 3', '5', 'Ageing', 'Olivier Dorme', 'Open', 'Review suggestions'),
 ('Hulpverleningszone Zuid-West Limburg', 'Fire, Belgium', 'Drone stage: Procurement', 'Verified', 'Tier 3', '5', 'Ageing', 'Bert Swijsen', 'Open', 'Review suggestions'),
]
EVK = {'Verified': 'verified', 'Likely': 'likely', 'Single weak source': 'weak', 'Sources disagree': 'disagree'}
FRK = {'Fresh': 'fresh', 'Ageing': 'ageing', 'Stale': 'stale'}

def accounts():
    name = 'V8_Accounts'
    body = page_header('Accounts', '12,520 public-safety agencies in 45 countries. The list opens on agencies with a dock; every agency is one tap away.', '<button class="btn">Saved views</button><button class="btn">Add account</button>')
    vs = views(['With a dock · 53', 'In FlytForce · 2', 'Tier 1 · 7', 'Tier 2 · 75', 'All · 12,520'])
    pend = '<a href="V8_PendingReview.dc.html" class="qv">Pending review<span class="mu" style="margin-left: 6px">7</span></a>'
    body += vs[:-len('</div>')] + pend + '</div>'
    body += filters(['Country', 'Agency type', 'Dock stage', 'Owner'])
    rows = []
    for a, t, st, e, tier, sc, fr, c, k, nx in ACC:
        f = 'V8_AccOverview' if a == 'Belgian Federal Police' else '#'
        stage = st if not st.startswith('Drone stage') else f'<span class="mu">{st}</span>'
        contact = (L(c, 'V8_Contacts', False) + sub('No email')) if c else '<span class="mu">Nobody named</span>'
        kund = f'<a class="tb" href="{"V8_Kundli.dc.html" if k == "Open" else "#"}">{k}</a>'
        rows.append([L(a, f) + sub(t), stage, dot(e, EVK[e]), tier + sub(sc), dot(fr, FRK[fr]), contact, kund, f'<a class="tb" href="#" style="white-space: normal">{nx}</a>'])
    body += table(['Account', 'Dock stage', 'Evidence ' + help_('Verified: an official record or 2 independent sources. Likely: one good source. Single weak source: not enough yet.'), 'SCUBA tier',
                   'Freshness ' + help_('Age of the newest fact: Fresh under 6 months, Ageing 6 to 12, Stale over 12.'), 'Top contact', 'Kundli', 'Next step'],
                  rows, title='Accounts', tone='accounts', sub='53 with a dock', select=True, minw=1100, foot=f'1–{len(ACC)} of 53, sorted by SCUBA tier, then score')
    put(name, 'Accounts', 'Accounts', [('Accounts', None)], body, 2800)

# ======================= 8–13. Account record: Belgian Federal Police =======================
ACCOUNT_TABS = [('Overview', 'V8_AccOverview'), ('Contacts', 'V8_AccContacts'), ('Activity', 'V8_AccActivity'), ('Procurement', 'V8_AccProcurement'), ('Sources', 'V8_AccSources'), ('History', 'V8_AccHistory')]
KBAR = f'<div style="display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; padding: 8px 0; border-top: 1px solid {LINE}; border-bottom: 1px solid {LINE}"><span><b>Kundli</b> <span class="lb" style="margin-left: 8px">Version 1, generated 4 Nov 2026. 11 records changed since.</span></span><div style="display: flex; gap: 12px"><a class="btn" href="V8_Kundli.dc.html">Open Kundli</a><button class="btn">Regenerate</button></div></div>'
BFP_ITEMS = [
 ('accounts', 'Fact', 'DJI Dock 3, Deployed', 'Verified, 2 sources (dhnet.be, 3 Nov 2026)'),
 ('leads', 'Contact status', 'Sébastien Joris is Champion', 'Named as drone unit coordinator, lameuse.be, 28 Oct 2026'),
 ('contacts', 'Email', 'Work email for Sébastien Joris, valid', 'On the agency\'s own domain, staff page saved 12 Nov 2026'),
 ('leads', 'Lead', 'Qualified as MQL', 'All lead criteria met on 17 Nov 2026'),
]

def bfp(name, tab, content, related, guess, between=''):
    head = record_header('Belgian Federal Police', 'National police, Belgium · Owner: Not set',
                         '<button class="btn">Watch</button><button class="btn">Find a champion</button><button class="pri">Add to outreach</button>',
                         'Dock stage: Deployed, DJI dock found, champion named', False, KBAR)
    kf = keyfields([('Dock stage ' + help_('Stage of the facts about the dock.'), 'Deployed', 'DJI Dock 3, added automatically'),
                    ('Drone stage', 'Deployed', 'since 2024. Expansion: Procurement'),
                    ('Evidence ' + help_('Verified: an official record or 2 independent sources.'), dot('Verified', 'verified'), '2 sources (DHnet, senate.be)'),
                    ('SCUBA tier', 'Tier 2', 'Score 9'),
                    ('Freshness ' + help_('Fresh under 6 months, Ageing 6 to 12, Stale over 12.'), dot('Fresh', 'fresh'), 'Newest fact: 3 Nov 2026')])
    body = head + kf + between + tabs(ACCOUNT_TABS, tab) + (two(content, related) if related else content)
    put(name, 'Belgian Federal Police · ' + tab, 'Accounts', [('Accounts', 'V8_Accounts'), ('Belgian Federal Police', None)], body, guess)

def blk(title, inner):
    return f'<div style="display: flex; flex-direction: column; gap: 8px; min-width: 0"><h3>{title}</h3>{inner}</div>'

def acc_overview():
    four = f'''<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 28px 32px">
{blk('Who to contact', f'<span>{L("Sébastien Joris", "V8_Contacts", False)} {tag("Champion", "leads")}</span><span class="lb">directeur coordinateur de la police fédérale de Liège</span>')}
{blk('Why reach out now', f'<span>{AI()}The Federal Police is testing drones, and a report says its Liège Drone Unit has a coordinator.</span>')}
{blk('What to say', f'<span>{AI()}Ask whether drone testing and procurement could include a dock; the agency is testing drones and has reported procurement for three drones.</span>')}
{blk('Open questions', f'<span>{AI()}What budget, grant, or tender supports a dock purchase?</span>')}
{blk('Where to meet', '<span class="mu">No event known</span>')}</div>'''
    gaps = ''.join(f'<div style="padding: 12px 0; border-bottom: 1px solid {LINE}">{g}</div>' for g in ['No budget fact yet: what budget, grant, or tender supports a dock purchase?', 'Not found yet: whether the three reported drone procurements were completed.'])
    left = section('Summary', f'<p style="margin: 0">{AI()}The Federal Police is testing drones, and its computed dock stage is procurement.</p>', '<button class="tb">Write now</button>') \
        + four \
        + section('Dock stage', stage_rail(['Intent', 'Pilot', 'Procurement', 'Deployed', 'Expanded'], 4) + '<span class="lb">Deployed: DJI Dock 3. Verified, 2 sources (dhnet.be, 3 Nov 2026)</span>') \
        + section('Gaps to verify', f'<div>{gaps}</div>', '<button class="tb">Ask agent to find</button>')
    right = rel('Contacts', '56', lst([(L('Sébastien Joris', 'V8_Contacts', False), tag('Champion', 'leads')),
                                       (L('Amber Maes', 'V8_Contacts', False), 'Dispatcher Meldkamer, Not checked yet')]) + tl('54 more', 'V8_AccContacts')) \
          + rel('Related accounts', '1', lst([(L('Federal Police: Shipping Police', '#', False), 'Unit of this account')]) + '<button class="tb" style="align-self: flex-start">Add program</button>') \
          + rel('Procurement', '', tl('No open tender for this account.', 'V8_AccProcurement'))
    bfp('V8_AccOverview', 'Overview', left, right, 2000, added_automatically(BFP_ITEMS, 'from the run on 17 Nov 2026'))

BFP_CONTACTS = [
 ('Sébastien Joris', 'directeur coordinateur de la police fédérale de Liège', True),
 ('Amber Maes', 'Dispatcher Meldkamer', False), ('An Gaukema', 'Hoofdcommissaris-Directeur Operaties CSD Antwerpen', False),
 ('Arnaud Corblin', 'Membre Calltaker/Dispatcher', False), ('Caroline Huens', 'Diensthoofd Sicad (noodcentrale 101 en Arrondissementeel Informatiekruispunt) Limburg', False),
 ('Charlotte Boccart', 'Logistique et Marchés Publics', False), ('Daisy Adam', 'IT Manager/coördinator', False), ('Davy Van De Keere', 'Logistiek Verantwoordelijke', False),
 ('Delphine Michelet', 'Supply Project Manager - Direction of the Logistics', False), ('Didier Vandecasteele', 'Directeur Operaties Fed Pol West-Vlaanderen', False),
 ('Elien Cock', 'Calltaker/ Dispatcher Cic-ov', False), ('Eric Snoeck', 'Chief Commissioner', False), ('Evy Hermans', 'Business Unit Manager Logistic and Financial Resources', False),
 ('Fabio Marcuzzi', 'Computer Scientist', False), ('Fabrice Bodson', 'Service Dispatcher', False),
]

def acc_contacts():
    rows = []
    for n, t, champ in BFP_CONTACTS:
        if champ:
            rows.append([L(n, 'V8_Contacts'), t, tag('Champion', 'leads'), 'Valid' + f'<div class="lb">{AI()}Added automatically</div>', '<span class="n">28 Oct 2026</span>', '<span class="mu">No event known</span>'])
        else:
            rows.append([L(n, 'V8_Contacts'), t, '<span class="mu">Not checked yet</span>', '<span class="mu">Not found</span>', 'Not dated', '<span class="mu">No event known</span>'])
    content = table(['Name', 'Title', 'Status ' + help_('Champion, Decision maker, Drone advocate or Not relevant. A person sets it; AI proposes it.'), 'Email', hw('Role last confirmed'), hw('Where to meet', 60)], rows,
                    title='Contacts', tone='contacts', sub='56', select=True, minw=0, foot=f'1–{len(rows)} of 56, sorted by status, then name')
    right = rel('Related accounts', '1', lst([(L('Federal Police: Shipping Police', '#', False), 'Unit of this account')]) + '<button class="tb" style="align-self: flex-start">Add program</button>')
    bfp('V8_AccContacts', 'Contacts', content, right, 2300)

ACT = [
 ('2026', [
  ('17 Nov 2026 · Contact role not verified in 12 months', 'Contact role not verified in 12 months: Sébastien Joris', None, None),
  ('4 Nov 2026 · Research run', 'Research run', None, None),
  ('Seen on a page saved 3 Nov 2026 · Stage', 'Belgian Federal Police is testing drones (pilot).', ('Likely', 'likely'), 'Trusted press'),
  ('Seen on a page saved 3 Nov 2026 · Contact role', 'This person is Coordinateur Cellule Drone Pol Fed Liège at Belgian Federal Police.', ('Single weak source', 'weak'), 'Weak source'),
  ('Seen in an article from 16 Oct 2026 · Contact role', 'This person is Commissaris at Belgian Federal Police.', ('Likely', 'likely'), 'Trusted press (Dronewatch | serieus over drones)'),
  ('16 Oct 2026 · At an event', 'At an event: Tien jaar UAS State Operator 2026', None, None),
  ('Seen in an article from 15 Oct 2026 · Contact role', 'This person is commissaire général de la police fédérale at Belgian Federal Police.', ('Likely', 'likely'), 'Trusted press (RTL Info)'),
  ('1 Jun 2026 · At an event', 'At an event: Missing Children Europe 2026', None, None),
  ('9 May 2026 · Stage', 'Belgian Federal Police is thinking about drones as first responders.', ('Likely', 'likely'), 'Trusted press'),
  ('28 Apr 2026 · At an event', 'At an event: Infopol Xpo 2026', None, None)]),
 ('2025', [
  ('Seen in an article from 20 May 2025 · Stage', 'Belgian Federal Police is buying drones (tender or budget).', ('Verified', 'verified'), 'Trusted press'),
  ('Seen in an article from 20 May 2025 · Contact role', 'This person is directeur coordinateur de la police fédérale de Liège at Belgian Federal Police.', ('Verified', 'verified'), 'Agency\'s own source (lavenir.net)'),
  ('1 Jan 2025 · At an event', 'At an event: World Police Summit 2025', None, None)]),
]

def acc_activity():
    out = ''
    for yr, items in ACT:
        rows = ''
        for meta, what, evd, src in items:
            e = f'<div class="lb">{dot(evd[0], evd[1])}</div><span class="lb">{src}</span><a class="tb" href="#" style="align-self: flex-start">Quote and source</a>' if evd else ''
            rows += f'<div style="display: grid; grid-template-columns: 16px minmax(0, 1fr); gap: 12px; padding: 8px 0"><span aria-hidden="true" style="width: 9px; height: 9px; border-radius: 50%; border: 1.5px solid {TONES["accounts"][0]}; margin-top: 4px"></span><div style="display: flex; flex-direction: column; gap: 2px"><span class="lb">{meta}</span><span>{what}</span>{e}</div></div>'
        out += f'<h3 style="margin-top: 8px">{yr}</h3><div style="border-left: 1px solid {LINE}; margin-left: 4px; padding-left: 0">{rows}</div>'
    content = section('Activity', '<span class="lb">14 accepted facts · newest first, not dated last</span>' + views(['All', 'Dock', 'Money', 'Stage'])
                      + f'<div><a href="#">62 AI suggestions</a> <span class="lb">Pending review</span></div>' + out)
    right = rel('Same list, other levels', '', lst([(L('Belgium activity', '#', False), 'Every Belgium account'), (L('Signals', 'V8_Signals', False), 'All of Europe')]))
    bfp('V8_AccActivity', 'Activity', content, right, 2300)

def acc_procurement():
    tend = table(['Notice', 'Status', 'Bid/No-Bid'], [['<b>No open tender for this account.</b>', '', '']], title='Open tenders', tone='accounts', minw=640,
                 howto='Open tenders for this account from TED and the national registers. A person sets Bid/No-Bid.')
    rows = ''.join(f'<div style="display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 14px 24px; border-top: 1px solid {LINE}; flex-wrap: wrap"><div style="display: flex; flex-direction: column; gap: 2px"><h3>{s}</h3><span class="mu">Not found yet</span></div><button class="btn">Research this country</button></div>'
                   for s in ['Money bands', 'Who decides', 'Frameworks', 'Thresholds', 'Procurement', 'Buying window'])
    rules = card(rows, title='Country rules: Belgium', tone='markets', action=tl('Open the country', '#'), flush=True)
    content = section('Purchase history', '<span class="mu">No purchase found in records yet.</span>') + tend + rules
    bfp('V8_AccProcurement', 'Procurement', f'<div style="display: flex; flex-direction: column; gap: 32px">{content}</div>', None, 2100)

def acc_sources():
    pages = [
     ('Schriftelijke vraag nr. 7-1396', '—', 'Trusted press', '4 Nov 2026', '2 facts'),
     ('Bewoner gaat inbrekers achterna in Mechelen, duo ingerekend door politie na klopjacht met drone en speurhond | Nieuwsblad', '—', 'Trusted press', '4 Nov 2026', '0'),
     ('Sprekers - Drone Summit', 'Drone Summit', 'Trusted press', '4 Nov 2026', '0'),
     ('Bilan d\'une année de vols pour les drones en Région bruxelloise | safe.brussels', '—', 'Agency\'s own source', '3 Nov 2026', '0'),
     ('Appui Technologique | safe.brussels', '—', 'Agency\'s own source', '3 Nov 2026', '0'),
     ('La Protection civile s\'équipe d\'un “drone” pour avoir une meilleure vision sur les incidents graves | Civiele Veiligheid', 'civieleveiligheid.be', 'Trusted press', '3 Nov 2026', '0'),
     ('Civiele Bescherming ontvangt “drone” om beter zicht te hebben op zware incidenten | Civiele Veiligheid', 'civieleveiligheid.be', 'Trusted press', '3 Nov 2026', '0'),
     ('Ook Theo Francken bevestigt het nu: antidroneteam rukte niet uit toen ‘spookdrone’ luchthaven van Zaventem teisterde | Nieuwsblad', '—', 'Trusted press', '3 Nov 2026', '0'),
     ('Apollo.io', '—', 'Pasted text', '3 Nov 2026', '1 fact'),
    ]
    rows = [[f'<div style="min-width: 150px"><a href="#">{p}</a></div>', f'<span style="overflow-wrap: anywhere">{pub}</span>', st, '<span class="mu">Not stated</span>', f'<span class="n">{sv}</span>', (f'<a href="#">{n}</a>' if n != '0' else n)] for p, pub, st, sv, n in pages]
    content = section('Researched with', '<span>All Belgium sources (333), this account\'s own news watch. <a href="#">Open Research sources</a></span>') \
        + '<div style="display: flex; flex-direction: column; gap: 12px"><p style="margin: 0" class="mu">Every page the research saved for this account. The last column says how many facts on this account came from each page; click it to see them.</p>' \
        + table(['Page', 'Publisher', hw('Source type', 60), hw('Published', 70) + help_('The date the page states, if any.'), 'Saved', hw('Facts used on this account ' + help_('Accepted facts on this account that cite this page.'), 120)], rows,
                title='Saved pages', tone='accounts', sub='125', right=(5,), minw=0, foot='1–9 of 125, newest saved first') + '</div>'
    right = rel('Source type', '', bars([('Trusted press', 65), ('Agency\'s own source', 56), ('Weak source', 3), ('Pasted text', 1)], 'accounts') + '<span class="lb">All 125 saved pages</span>')
    bfp('V8_AccSources', 'Sources', content, right, 2100)

def acc_history():
    comp = table(['When', 'What changed', 'From', 'To'], [['<span class="n" style="white-space: nowrap">17 Nov 2026</span>', 'Dock stage', 'Not known yet', 'Deployed']],
                 title='Computed changes', tone='accounts', sub='Values the app computes from accepted facts, as checked each night.', minw=0)
    auto = f'<span style="white-space: nowrap">{AI()}Auto-accept</span><div><button class="tb">Undo</button></div>'
    me = '<span style="word-break: break-all">p3-test-approver@flytbase.com</span>'
    rc = '<div class="lb">recomputed from evidence (rule 9.1/9.2)</div>'
    rows = [
     ['<span class="n" style="white-space: nowrap">17 Nov 2026</span>', 'Lead: status', '—', 'mql', '—', auto],
     ['<span class="n" style="white-space: nowrap">17 Nov 2026</span>', 'Contact: email', '—', 'work email, valid', '<a href="#">Saved page</a>', auto],
     ['<span class="n" style="white-space: nowrap">17 Nov 2026</span>', 'Contact: status', 'candidate', 'champion', '<a href="#">Saved page</a>', auto],
     ['<span class="n" style="white-space: nowrap">17 Nov 2026</span>', 'Fact: record', '—', 'type: dock_deployment; vendor: DJI; stage: deployed', '<a href="#">Saved page</a>', auto],
     ['<span class="n" style="white-space: nowrap">6 Nov 2026</span>', 'Fact: confidence' + rc, 'unverified', 'likely', 'By hand', me],
     ['<span class="n" style="white-space: nowrap">6 Nov 2026</span>', 'Fact: confidence' + rc, 'likely', 'confirmed', 'By hand', me],
     ['<span class="n" style="white-space: nowrap">4 Nov 2026</span>', 'Fact: event date', 'date: —; words: —', 'date: 2024-01-01; words: depuis le début de l\'année 2024; precision: year', '<a href="#">Saved page</a>', me],
     ['<span class="n" style="white-space: nowrap">4 Nov 2026</span>', 'Fact: confidence' + rc, 'unverified', 'likely', 'By hand', me],
     ['<span class="n" style="white-space: nowrap">4 Nov 2026</span>', 'Fact: record', '—', 'type: stage; stage: deployed', 'By hand', me],
     ['<span class="n" style="white-space: nowrap">4 Nov 2026</span>', 'Contact: status', '—', 'candidate', 'By hand', me],
     ['<span class="n" style="white-space: nowrap">4 Nov 2026</span>', 'Fact: record', '—', 'person_role', 'By hand', me],
     ['<span class="n" style="white-space: nowrap">3 Nov 2026</span>', 'Fact: record', '—', 'person_role', 'By hand', me],
     ['<span class="n" style="white-space: nowrap">3 Nov 2026</span>', 'Profile: tier<div class="lb">SCUBA suggestion from facts</div>', '3', '2', 'By hand', me],
     ['<span class="n" style="white-space: nowrap">3 Nov 2026</span>', 'Fact: event date', 'date: —; words: —', 'date: 2015-12-23; words: 23 december 2015 om 13:58; precision: day', '<a href="#">Saved page</a>', me],
    ]
    hist = table(['When', 'What changed', 'From', 'To', 'Source', 'By'], rows, title='History', tone='accounts', sub='newest first', minw=0, foot='1–14, newest first')
    right = rel('Same list, other levels', '', lst([(L('Signals', 'V8_Signals', False), 'Changes across Europe')]))
    bfp('V8_AccHistory', 'History', comp + hist, right, 2100)

# ======================= 14. Kundli =======================
def kundli():
    name = 'V8_Kundli'
    head = f'<header style="display: flex; justify-content: space-between; align-items: flex-end; gap: 24px; flex-wrap: wrap"><div style="display: flex; flex-direction: column; gap: 6px; max-width: 860px"><a href="V8_AccOverview.dc.html" class="lb">Belgian Federal Police</a><h1>Kundli: Belgian Federal Police</h1><p style="margin: 0" class="mu">{AI()}Version 1, generated 4 Nov 2026. A research document, not a fact. Facts come only from the review screen.</p></div><button class="pri">Regenerate</button></header>'
    src = ' <a href="#" class="lb">source</a>'
    def ul(items): return '<ul>' + ''.join(f'<li>{i}</li>' for i in items) + '</ul>'
    secs = [
     ('Summary', '<p style="margin: 0">The available pages describe the Federal Police using a drone for accident photogrammetry and as an aid to the Missing Persons Unit, with further drone purchases reported as in procurement. They establish an early operational use, but do not identify current fleet size, models, sites beyond Brasschaat and Brussels, or a first-responder drone programme. Recent public comments about increased suspicious drone activity and police preparedness make current capability and procurement status worth checking now.</p>'),
     ('What we know', ul([
      '<b>Docks:</b> A first drone was reported in use by the Federal Police\'s Air Support Directorate in Brasschaat; the page gives no maker or model. It was intended to support road police with post-accident photogrammetry and to assist the Missing Persons Unit.' + src,
      '<b>Docks / procurement:</b> The same report said purchase procedures were underway for two drones for the Directorate of Special Units and one for the Federal Judicial Police laboratory in Brussels; these were procurement, not confirmed deployments. No makers, models, or later outcomes are given.' + src,
      '<b>Stage:</b> The report described one drone in use and three additional drones in purchase procedures. It also described work toward uniform training for police drone pilots and operators.' + src,
      '<b>Money:</b> No purchase prices, budget figures, or funding source are provided in the available pages.' + src,
      '<b>People:</b> Federal Police Commissioner General Eric Snoeck publicly discussed suspicious drones and police preparedness in an interview with bel RTL.' + src])),
     ('Timeline', ul([
      '<b>23 December 2015:</b> A report said the Air Support Directorate had put its first drone into use in Brasschaat, and that purchase procedures were underway for three more drones.' + src,
      '<b>10 August 2017:</b> A report described a new Interior Ministry circular concerning drone use at major events, including the possible requirement for prior authorisation from the mayor following a risk analysis.' + src,
      '<b>27 October 2021:</b> A written Senate question asked about police use of Chinese-made drones and possible purchases; the supplied page includes the question and chronology, but not the minister\'s answer.' + src,
      '<b>Seen in a page from 15 October:</b> Eric Snoeck spoke about increased suspicious drones and cyberattacks, and said police were preparing and adapting their methods.' + src])),
     ('Who leads', ul(['<b>Eric Snoeck — Commissioner General of the Federal Police:</b> In a bel RTL interview, he discussed the increase in suspicious drones and said police were preparing for possible crises and adapting their methods to address drones professionally.' + src])),
     ('What is not found yet', ul([
      'The current operational drone count, fleet status, and locations beyond the historical references to Brasschaat and Brussels.',
      'Drone makers, models, capabilities, communications or data-storage arrangements, and whether any equipment is Chinese-made.',
      'Whether the three reported procurements were completed, and any subsequent purchases or tenders.',
      'Whether the Federal Police currently operates drones as first responders, including response times, dispatch arrangements, or service coverage.',
      'Current funding, unit prices, and programme ownership.',
      'Current pilot and operator numbers, training standards, and the status of the uniform-training work described in 2015.',
      'The minister\'s answer to Senate written question 7-1396; the supplied page shows the question and chronology but not the answer.'])),
     ('Next steps for the researcher', ul([
      'Locate the ministerial answer to Senate question 7-1396 and check for fleet, manufacturer, security, and procurement details.',
      'Search current Federal Police and Belgian procurement records for drone tenders, awards, contract values, and delivery status.',
      'Seek confirmation from the Air Support Directorate, Special Units, and Federal Judicial Police laboratory on present fleet numbers, sites, and operational roles.',
      'Check for public materials on drone dispatch, first-responder use, pilot training, and procedures for handling suspicious drones.',
      'Verify current data-security requirements and whether the police have published manufacturer or hosting restrictions.'])),
    ]
    doc = ''.join(f'<section style="display: flex; flex-direction: column; gap: 12px; padding: 24px 0; border-top: {"0" if i == 0 else "1px solid " + LINE}"><h2>{t}</h2>{c}</section>' for i, (t, c) in enumerate(secs))
    toc = '<ol style="gap: 8px">' + ''.join(f'<li><a href="#" style="text-decoration: none">{t}</a></li>' for t, _ in secs) + '</ol>'
    nav = card(toc, title='Contents', tone='accounts')
    body = head + f'<div style="display: flex; gap: 24px; align-items: flex-start; flex-wrap: wrap"><div style="flex: 0 1 240px; min-width: 0; position: sticky; top: 16px">{nav}</div><article class="card" style="flex: 1 1 620px; padding: 8px 32px; gap: 0; max-width: 820px">{doc}</article></div>'
    put(name, 'Kundli · Belgian Federal Police', 'Accounts', [('Accounts', 'V8_Accounts'), ('Belgian Federal Police', 'V8_AccOverview'), ('Kundli', None)], body, 2400)

# ======================= 15. Account review (one agency at a time) =======================
def acc_review():
    name = 'V8_AccReview'
    head = f'<header style="display: flex; flex-direction: column; gap: 6px"><span class="lb">Belgium</span><h1>Belgian Federal Police</h1><p style="margin: 0" class="mu">62 AI suggestions to review. Accept only what the quote says; plans never count as a deployment.</p></header>'
    head += '<div style="display: flex; gap: 12px; align-items: center; flex-wrap: wrap; margin-top: -16px"><button class="tb">Mark being researched</button><button class="btn">Mark researched</button><a class="btn" href="V8_AccOverview.dc.html">Open account</a></div>'
    body = head + views(['All · 49', 'Dock · 8', 'Stage · 23', 'Money · 12', 'People · 2', 'Date · 4', 'Second reviewer disagrees · 3'])
    body += '<div style="display: flex; gap: 12px; align-items: flex-end"><label style="display: flex; flex-direction: column; gap: 4px"><span class="lb">Source</span><select class="sel"><option>All</option></select></label><button class="tb">Clear</button></div>'
    def eng(t): return f'<div class="lb" style="margin-top: 4px"><b>In English:</b> {t}</div>'
    nov = '<div class="lb">No vendor in these words. Edit to pick a vendor named on this page, or Unknown.</div>'
    def acts(on): return f'<div style="display: flex; flex-direction: column; align-items: flex-start"><button class="btn"{"" if on else " disabled style=\"color: " + FAINT + "\""}>Accept</button><button class="tb">Edit and accept</button><button class="tb">Reject</button></div>'
    nc = '<span class="mu">Not checked</span>'
    R = [
     ['Dock', '<b>DJI · 18</b>' + sub('Seen on a page saved 4 Nov 2026'), '“De vloot van drones gebruikt door de Federale Politie telt <b>18</b> drones van het Chinese merk <b>DJI</b>”' + eng('The fleet of drones used by the Federal Police comprises 18 drones of the Chinese brand DJI'), '<a href="#">senate.be</a>' + sub('seen on a page saved 4 Nov 2026'), nc, acts(True)],
     ['Dock', '<b>5</b>' + sub('Seen on a page saved 4 Nov 2026') + nov, '“De levering van vijf bijkomende drones van het merk DJI is binnenkort voorzien”' + eng('The delivery of five additional DJI drones is planned soon'), '<a href="#">senate.be</a>' + sub('seen on a page saved 4 Nov 2026'), nc, acts(False)],
     ['Dock', '<b>14</b>' + sub('Seen on a page saved 3 Nov 2026') + nov, '“De federale politie bezit, weliswaar de drones van de speciale eenheden niet meegerekend, op dit ogenblik over veertien operationele toestellen”' + eng('The federal police owns, not counting the drones of the special units, fourteen operational devices at this time.'), '<a href="#">senate.be</a>' + sub('seen on a page saved 3 Nov 2026'), nc, acts(False)],
     ['Dock', '<b>63</b>' + sub('Seen on a page saved 3 Nov 2026') + nov, '“De federale politie beschikt momenteel over <b>63</b> drones.”' + eng('The federal police currently has 63 drones.'), '<a href="#">dekamer.be</a>' + sub('seen on a page saved 3 Nov 2026'), nc, acts(False)],
     ['Dock', '<b>50 · 2020</b>' + sub('Seen on a page saved 3 Nov 2026') + nov, '“De federale politie heeft momenteel <b>50</b> drones geregistreerd als "Staat drones".”' + eng('The Federal Police currently has 50 drones registered as "State drones".'), '<a href="#">dekamer.be</a>' + sub('seen on a page saved 3 Nov 2026'), nc, acts(False)],
     ['Dock', '<b>5</b>' + sub('Seen on a page saved 3 Nov 2026') + nov, '“De Directie Luchtsteun gebruikt vijf drones, waaronder een apparaat dat aan de Gerechtelijke Politie toebehoort.”' + eng('The Directorate of Air Support uses five drones, including a unit belonging to the Judicial Police.'), '<a href="#">dekamer.be</a>' + sub('seen on a page saved 3 Nov 2026'), nc, acts(False)],
     ['Dock', '<b>3</b>' + sub('Seen on a page saved 3 Nov 2026') + nov, '“De federale politie wil drie hoogtechnologische drones kopen voor haar Speciale Eenheden en de wetenschappelijke en technische politie.”' + eng('The federal police wants to buy three high-tech drones for its Special Units and the scientific and technical police.'), '<a href="#">hbvl.be</a>' + sub('seen on a page saved 3 Nov 2026'), nc, acts(False)],
     ['Dock', '<b>DJI · DJI zen muse X5</b>' + sub('Seen on a page saved 3 Nov 2026'), '“De camera die eronder hangt is van het type ‘<b>DJI zen muse X5</b>’.”<div><button class="tb">Translate to English</button></div>', '<a href="#">eu-st01.ext.exlibrisgroup.com</a>' + sub('seen on a page saved 3 Nov 2026'), nc, acts(True)],
     ['Stage', '<b>procurement</b>' + sub('Seen in an article from 22 Oct 2026') + '<div class="lb">The passage states a police-cooperation memorandum, not a drone purchase, tender, or approved contract; it does not justify procurement stage.</div>', '“signed a Memorandum of Understanding on police cooperation between the Ministry of Interior of the State of Qatar and the Federal Police of the Kingdom of Belgium”', '<a href="#">qatarliving.com</a>' + sub('seen in an article from 22 Oct 2026'), dot('Disagrees', 'disagree'), acts(True)],
    ]
    bar = f'<div style="display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap"><span class="lb">Words like “will”, “plans to” or “aims to” never mean the drones are in use.</span><button class="pri">Accept all shown that agree (12)</button></div>'
    body += bar + table(['Question', 'AI suggestion', 'Quote on the saved page', 'Source', 'Second reviewer', ''], R, title='AI suggestions', tone='review', sub='49 shown', minw=1000, foot='1–9 of 49')
    put(name, 'Belgian Federal Police · Review', 'Accounts', [('Accounts', 'V8_Accounts'), ('Belgian Federal Police', 'V8_AccOverview'), ('Review', None)], body, 2300)

# ======================= 16. Review queue =======================
def review():
    name = 'V8_Review'
    body = page_header('Review queue', 'AI suggestions wait here until a person accepts or rejects them. Review one account at a time.', '<a class="btn" href="V8_AddPage.dc.html">+ Add page</a><button class="pri">Start review</button>')
    body += views(['AI suggestions · 7,425', 'Match review · 2,989', 'Processing errors · 142', 'Came back · 0', 'Added by hand · 83'])
    body += f'<div style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-top: -8px">{icon_tile("ask")}<span>Items added automatically are on each account, not here. <a href="V8_PendingReview.dc.html">7 accounts pending review</a></span></div>'
    q = [('Norwegian Police Service', 'Norway', 217), ('Swedish Police Authority', 'Sweden', 82), ('British Transport Police', 'United Kingdom', 79), ('National Police Chiefs\' Council', 'United Kingdom', 76),
         ('Ministry of Defence', 'Netherlands', 76), ('Norwegian Coastal Administration', 'Norway', 72), ('Netherlands Police', 'Netherlands', 69), ('Calabria Region', 'Italy', 68),
         ('Tatra Volunteer Mountain Rescue', 'Poland', 67), ('Police zone Antwerpen (5345)', 'Belgium', 67), ('München Fire Department (Berufsfeuerwehr)', 'Germany', 66), ('Belgian Defence', 'Belgium', 63),
         ('Belgian Federal Police', 'Belgium', 62), ('Police zone Limburg Regio Hoofdstad (5907)', 'Belgium', 60), ('Police zone Rivierenland (5913)', 'Belgium', 59), ('Croatian Mountain Rescue Service', 'Croatia', 59),
         ('Home Office', 'United Kingdom', 57), ('Sant Josep de sa Talaia Town Council', 'Spain', 55), ('Metropolitan Police Service', 'United Kingdom', 52), ('Danish Defence Acquisition and Logistics Organisation (DALO/FMI)', 'Denmark', 51),
         ('Hamburg Police', 'Germany', 50), ('Bohemian Switzerland National Park Administration', 'Czechia', 49), ('Rijkswaterstaat (Directorate-General for Public Works and Water Management)', 'Netherlands', 42), ('Police zone Lesse et Lhomme (5313)', 'Belgium', 42)]
    rows = [[L(a, 'V8_AccReview' if a == 'Belgian Federal Police' else '#'), c, f'<span class="n">{n}</span>'] for a, c, n in q]
    body += table(['Account', 'Country', 'Pending'], rows, title='AI suggestions', tone='review', sub='7,425', right=(2,), minw=640, foot=f'1–{len(q)} of the accounts with suggestions, most pending first',
                  howto='Each suggestion shows its quote on the saved page. Open an account to review its suggestions one at a time.')
    put(name, 'Review queue', 'Review queue', [('Review queue', None)], body, 1900)

# ======================= manifest =======================
PLANS = [
 ('V8_Dashboard', 'Dashboard · Dashboard', '/dashboard', 'KPI tiles, the two charts and the four bottom cards take their object colours. The Priority table moves into a card with a signals title row; New dock tags turn rose and evidence shows a green dot. A new Pending review card lists accounts with items added automatically and links to all of them; the Waiting for you counts move under its Open Review queue link.'),
 ('V8_PendingReview', 'Dashboard · Pending review', '/pending-review', 'New screen, reached from the Dashboard card and the Accounts quick view. One accounts table in a card lists each account with items added automatically, how many, when, and what kinds. Each row opens the account or keeps all its items.'),
 ('V8_Signals', 'Signals · Signals', '/signals', 'The signals table moves into a card with a rose title row. Type words become rose tags, and evidence shows a coloured dot (green Verified, blue Likely, grey Single weak source). Priority keeps its amber mark.'),
 ('V8_SignalsDrawer', 'Signals · Signal panel', '/signals', 'The same list with one signal open in the side panel. The panel shows the fields a signal row holds (date, type, account, country, agency type, review state, evidence) plus what changed and its AI line.'),
 ('V8_Ask', 'Ask · Researcher', '/researcher', 'Same layout and words. The conversations list and the ask area each sit in a white card, with the Ask blue on their icons.'),
 ('V8_Leads', 'Leads · Leads', '/leads', 'The leads table moves into a card with a green title row; evidence shows a green dot. Two MQL rows show "Qualified automatically" with the date and an Undo text button.'),
 ('V8_Accounts', 'Accounts · Accounts', '/accounts', 'The accounts table moves into a card with a blue title row. Evidence and freshness show coloured dots. A Pending review quick view with its count is added.'),
 ('V8_AccOverview', 'Accounts · Account record, Overview', '/accounts/[id]', 'Evidence and freshness show coloured dots, and the Champion tag turns green. The Added automatically list sits between the key fields and the tabs, with Keep and Undo for each item. The Dock stage rail fills the reached stages in the navy-to-blue ramp.'),
 ('V8_AccContacts', 'Accounts · Account record, Contacts', '/accounts/[id]/contacts', 'The contacts table moves into a card with a teal title row, and the Contacts heading becomes its title. The Champion tag turns green.'),
 ('V8_AccActivity', 'Accounts · Account record, Activity', '/accounts/[id]/activity', 'Same timeline and words. Evidence words show coloured dots, and the timeline marks take the Accounts blue.'),
 ('V8_AccProcurement', 'Accounts · Account record, Procurement', '/accounts/[id]/procurement', 'The open tenders table moves into a card. The Belgium country rules move into one card with an olive Markets title row, one line per rule.'),
 ('V8_AccSources', 'Accounts · Account record, Sources', '/accounts/[id]/sources', 'The saved pages table moves into a card with a blue title row. Source type counts on the right become a blue bar list.'),
 ('V8_AccHistory', 'Accounts · Account record, History', '/accounts/[id]/history', 'Computed changes and History each move into a card. Rows written by the Auto-accept job show that name and an Undo text button.'),
 ('V8_Kundli', 'Accounts · Kundli', '/accounts/[id]/kundli', 'Same document and words. The contents list and the document each sit in a white card.'),
 ('V8_AccReview', 'Accounts · Account review', '/accounts/[id]/review', 'The suggestions table moves into a card with a Review queue title row. "Disagrees" from the second reviewer shows a red dot.'),
 ('V8_Review', 'Review queue · Review queue', '/review', 'The accounts table moves into a card with a Review queue title row. A line above it says items added automatically are on each account and links to the accounts pending review.'),
]

if __name__ == '__main__':
    for fn in [dashboard, pending_review, signals, signals_drawer, ask, leads, accounts, acc_overview, acc_contacts, acc_activity, acc_procurement, acc_sources, acc_history, kundli, acc_review, review]:
        fn()
    man = [{'file': n + '.dc.html', 'title': t, 'route': r, 'h': SIZES[n], 'plan': p} for n, t, r, p in PLANS]
    json.dump(man, open(os.path.join(HERE, 'manifest_a.json'), 'w'), indent=1, ensure_ascii=False)
    print(json.dumps(SIZES))
