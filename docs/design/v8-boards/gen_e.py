# V9 account record (owner, 18 Nov 2026): "our screens/tabs inside the account page are not that good;
# I don't need a popup, just things neatly organised". One column, every block a card on one grid:
# header → Details (every key fact, one label/value grid) → Added automatically → tabs → the tab's cards.
# Same words and real data as the V8 boards (Belgian Federal Police, dev database, 17 Nov 2026).
import sys, os, json
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from kit8 import *
import gen_a as A  # data and small blocks of the V8 account boards (main guard: importing writes nothing)

OUT = os.path.join(HERE, '..', 'canvas8', 'project')
HF = os.path.join(HERE, 'heights_e.json')
MEASURED = json.load(open(HF)) if os.path.exists(HF) else {}
SIZES = {}

def H(name, guess):
    m = MEASURED.get(name + '.dc.html')
    return ((m + 9) // 10) * 10 if m else guess

TABS = [('Overview', 'V9_AccOverview'), ('Contacts', 'V9_AccContacts'), ('Activity', 'V9_AccActivity'),
        ('Procurement', 'V9_AccProcurement'), ('Sources', 'V9_AccSources'), ('History', 'V9_AccHistory')]

def pair(label, value, note=''):
    return (f'<div style="display: flex; flex-direction: column; gap: 2px; min-width: 0; padding: 12px 0; border-top: 1px solid {LINE}">'
            f'<span class="lb">{label}</span><span style="font-weight: 600">{value}</span>{f"<span class=\"lb\">{note}</span>" if note else ""}</div>')

def details():
    """Every key fact of the account in one card: four even columns, label above value, a short note under it."""
    p = [
        pair('Dock stage ' + help_('Stage of the facts about the dock.'), 'Deployed', 'DJI Dock 3'),
        pair('Drone stage', 'Deployed', 'since 2024 · Expansion: Procurement'),
        pair('Evidence ' + help_('Verified: an official record or 2 independent sources.'), dot('Verified', 'verified'), '2 sources (DHnet, senate.be)'),
        pair('Freshness ' + help_('Fresh under 6 months, Ageing 6 to 12, Stale over 12.'), dot('Fresh', 'fresh'), 'Newest fact: 3 Nov 2026'),
        pair('SCUBA tier', 'Tier 2', 'Score 9'),
        pair('Lead', tag('MQL', 'leads'), f'{AI()}Qualified automatically, 17 Nov 2026'),
        pair('Champion', L('Sébastien Joris', 'V9_AccContacts', False), 'directeur coordinateur, Liège'),
        pair('Contacts', '<span class="n">56</span>', '1 Champion · 55 Not checked yet'),
        pair('Agency type', 'National police'),
        pair('Country', L('Belgium', '#', False), 'Country priority: High'),
        pair('Owner', 'Not set', '<button class="tb" style="min-height: 0; font-size: 13px">Set owner</button>'),
        pair('Related accounts', L('Federal Police: Shipping Police', '#', False), 'Unit of this account'),
    ]
    grid_ = f'<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); column-gap: 24px">{"".join(p)}</div>'
    kundli = (f'<div style="display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; padding: 12px 0 0; border-top: 1px solid {LINE}">'
              f'<span><b>Kundli</b> <span class="lb" style="margin-left: 8px">Version 1, generated 4 Nov 2026. 11 records changed since.</span></span>'
              f'<div style="display: flex; gap: 12px"><a class="btn" href="V8_Kundli.dc.html">Open Kundli</a><button class="btn">Regenerate</button></div></div>')
    return card(grid_ + kundli, title='Details', tone='accounts', action='<span class="lb">Latest source: 4 Nov 2026, senate.be</span>')

def header():
    nav = ('<div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap">'
           '<a class="tb" href="V8_Accounts.dc.html" style="font-size: 13px; min-height: 32px">All accounts</a>'
           '<div style="display: flex; gap: 8px; align-items: center"><span class="lb">3 of 53</span>'
           '<button class="btn" style="min-height: 36px" aria-label="Previous account">Previous</button><button class="btn" style="min-height: 36px" aria-label="Next account">Next</button></div></div>')
    head = record_header('Belgian Federal Police', 'National police, Belgium',
                         '<button class="btn">Watch</button><button class="btn">Find a champion</button><button class="pri">Add to outreach</button>',
                         'Dock stage: Deployed, DJI dock found, champion named')
    return nav + head

def page(name, tab, cards, guess):
    body = header() + details() + added_automatically(A.BFP_ITEMS, 'from the run on 17 Nov 2026') + tabs(TABS, tab) \
        + f'<div style="display: flex; flex-direction: column; gap: 24px; margin-top: -8px">{cards}</div>'
    h = H(name, guess)
    write(os.path.join(OUT, name + '.dc.html'), screen('Belgian Federal Police · ' + tab, 'Accounts', [('Accounts', 'V8_Accounts'), ('Belgian Federal Police', None)], body, h))
    SIZES[name] = h

def pairs(*cards_):
    """Small cards two side by side, equal height."""
    return f'<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; align-items: stretch">{"".join(cards_)}</div>'

def fit(x):
    return f'<div style="align-self: flex-start; max-width: 100%">{x}</div>'

def item(title, body):
    return f'<div style="display: flex; flex-direction: column; gap: 4px; min-width: 0"><span class="lb">{title}</span><span>{body}</span></div>'

# ---------------- Overview ----------------
def overview():
    summary = card(
        f'<p style="margin: 0">{AI()}The Federal Police is testing drones, and its computed dock stage is procurement.</p>'
        f'<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 20px 32px; padding-top: 12px; border-top: 1px solid {LINE}">'
        + item('Who to contact', f'{L("Sébastien Joris", "V9_AccContacts", False)} {tag("Champion", "leads")}<div class="lb">directeur coordinateur de la police fédérale de Liège</div>')
        + item('Why reach out now', f'{AI()}The Federal Police is testing drones, and a report says its Liège Drone Unit has a coordinator.')
        + item('What to say', f'{AI()}Ask whether drone testing and procurement could include a dock; the agency is testing drones and has reported procurement for three drones.')
        + item('Open questions', f'{AI()}What budget, grant, or tender supports a dock purchase?')
        + item('Where to meet', '<span class="mu">No event known</span>')
        + '</div>',
        title='Summary', tone='accounts', action='<button class="tb">Write now</button>')
    docks = (f'<div style="display: flex; justify-content: space-between; gap: 12px; padding: 12px 0; border-top: 1px solid {LINE}">'
             f'<div style="display: flex; flex-direction: column; gap: 2px"><b>DJI Dock 3</b><span class="lb">dhnet.be, 3 Nov 2026</span></div>'
             f'<div style="display: flex; flex-direction: column; gap: 2px; align-items: flex-end"><span>Deployed</span><span class="lb">{dot("Verified", "verified")}</span></div></div>')
    dock = card(A.stage_rail(['Intent', 'Pilot', 'Procurement', 'Deployed', 'Expanded'], 4) + docks, title='Dock stage', tone='accounts', action=A.tl('All facts', 'V9_AccActivity'))
    gaps = card(''.join(f'<div style="padding: 12px 0; border-top: 1px solid {LINE}">{g}</div>' for g in
                        ['No budget fact yet: what budget, grant, or tender supports a dock purchase?',
                         'Not found yet: whether the three reported drone procurements were completed.']),
                title='Gaps to verify', tone='accounts', action='<button class="tb">Ask agent to find</button>')
    top = [c for c in A.BFP_CONTACTS[:4]]
    crow = [[L(n, 'V9_AccContacts'), t, tag('Champion', 'leads') if ch else '<span class="mu">Not checked yet</span>'] for n, t, ch in top]
    contacts = table(['Name', 'Title', 'Status'], crow, title='Contacts', tone='contacts', sub='56', minw=0, action=A.tl('All 56 contacts', 'V9_AccContacts'))
    recent = ''
    for meta, what, evd, src in A.ACT[0][1][:5]:
        e = f'<span class="lb">{dot(evd[0], evd[1])} · {src}</span>' if evd else ''
        recent += f'<div style="display: flex; flex-direction: column; gap: 2px; padding: 12px 0; border-top: 1px solid {LINE}"><span class="lb">{meta}</span><span>{what}</span>{e}</div>'
    activity = card(recent, title='Recent activity', tone='accounts', action=A.tl('All activity', 'V9_AccActivity'))
    page('V9_AccOverview', 'Overview', summary + pairs(dock, gaps) + pairs(contacts, activity), 2300)


# Org chart (owner, 18 Nov 2026: "we need a contacts list map also" → org chart). Units come from each
# contact's own title (the page's words), never guessed; a contact with no unit in its title sits under the account.
ORG = [
 ('Leadership', [('Eric Snoeck', 'Chief Commissioner', None)]),
 ('Liège', [('Sébastien Joris', 'directeur coordinateur de la police fédérale de Liège', 'champion')]),
 ('Antwerpen', [('An Gaukema', 'Hoofdcommissaris-Directeur Operaties CSD Antwerpen', None)]),
 ('West-Vlaanderen', [('Didier Vandecasteele', 'Directeur Operaties Fed Pol West-Vlaanderen', None)]),
 ('Limburg', [('Caroline Huens', 'Diensthoofd Sicad Limburg', None)]),
 ('Logistics and procurement', [('Charlotte Boccart', 'Logistique et Marchés Publics', None), ('Delphine Michelet', 'Supply Project Manager, Direction of the Logistics', None),
                                ('Evy Hermans', 'Business Unit Manager Logistic and Financial Resources', None), ('Davy Van De Keere', 'Logistiek Verantwoordelijke', None)]),
 ('Dispatch', [('Amber Maes', 'Dispatcher Meldkamer', None), ('Arnaud Corblin', 'Membre Calltaker/Dispatcher', None), ('Elien Cock', 'Calltaker/Dispatcher Cic-ov', None), ('Fabrice Bodson', 'Service Dispatcher', None)]),
 ('IT', [('Daisy Adam', 'IT Manager/coördinator', None), ('Fabio Marcuzzi', 'Computer Scientist', None)]),
]
STATUS = {'champion': ('Champion', 'leads'), 'decision_maker': ('Decision maker', 'accounts'), 'drone_advocate': ('Drone advocate', 'contacts')}

def person(n, t, st):
    ink = TONES[STATUS[st][1]][0] if st else FAINT
    chip = tag(STATUS[st][0], STATUS[st][1]) if st else '<span class="lb">Not checked yet</span>'
    bold = 'border: 1.5px solid ' + ink + '; background: ' + TONES[STATUS[st][1]][1] if st else 'border: 1px solid ' + LINE + '; background: #FFFFFF'
    return (f'<a href="V8_Contacts.dc.html" style="display: flex; flex-direction: column; gap: 2px; padding: 10px 12px; border-radius: 10px; {bold}; text-decoration: none; color: {INK}; min-width: 0">'
            f'<span style="font-weight: 600">{n}</span><span class="lb" style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap" title="{E(t)}">{t}</span><span style="margin-top: 2px">{chip}</span></a>')

def org_chart():
    top = ORG[0]
    root = (f'<div style="display: flex; flex-direction: column; align-items: center; gap: 0">'
            f'<div style="padding: 10px 20px; border-radius: 10px; background: {TONES["accounts"][1]}; color: {TONES["accounts"][0]}; font-weight: 600">Belgian Federal Police</div>'
            f'<span aria-hidden="true" style="width: 1px; height: 16px; background: {LINE}"></span>'
            f'<div style="width: 260px">{person(*top[1][0])}</div>'
            f'<span aria-hidden="true" style="width: 1px; height: 20px; background: {LINE}"></span></div>')
    units = ''
    for name, ppl in ORG[1:]:
        units += (f'<div style="display: flex; flex-direction: column; gap: 8px; min-width: 0; padding-top: 12px; border-top: 2px solid {LINE}">'
                  f'<div style="display: flex; justify-content: space-between; align-items: baseline"><b>{name}</b><span class="lb n">{len(ppl)}</span></div>'
                  + ''.join(person(*p) for p in ppl) + '</div>')
    grid_ = f'<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 24px 16px; align-items: start">{units}</div>'
    legend = ('<div class="lb" style="display: flex; gap: 16px; flex-wrap: wrap; align-items: center; padding-top: 12px; border-top: 1px solid ' + LINE + '">'
              + ''.join(f'<span style="display: inline-flex; gap: 6px; align-items: center">{tag(w, t)}</span>' for w, t in STATUS.values())
              + '<span>Units come from each contact\'s own title. 41 contacts with no unit in their title are in the list below.</span></div>')
    return card(root + grid_ + legend, title='Org chart', tone='contacts', sub='15 of 56 contacts',
                action='<button class="tb">Move a contact</button>')

# ---------------- Contacts ----------------
def contacts():
    rows = []
    for n, t, champ in A.BFP_CONTACTS:
        if champ:
            rows.append([L(n, 'V8_Contacts'), t, tag('Champion', 'leads'), 'Valid' + f'<div class="lb">{AI()}Added automatically</div>', '<span class="n">28 Oct 2026</span>', '<span class="mu">No event known</span>'])
        else:
            rows.append([L(n, 'V8_Contacts'), t, '<span class="mu">Not checked yet</span>', '<span class="mu">Not found</span>', 'Not dated', '<span class="mu">No event known</span>'])
    tbl = table(['Name', 'Title', 'Status ' + help_('Champion, Decision maker, Drone advocate or Not relevant. A person sets it; AI proposes it.'), 'Email', 'Role last confirmed', 'Where to meet'], rows,
                title='Contacts', tone='contacts', sub='56', select=True, minw=0, foot=f'1–{len(rows)} of 56, sorted by status, then name',
                action='<button class="btn">Add contact</button>')
    page('V9_AccContacts', 'Contacts', org_chart() + fit(views([('All', 56), ('Champion', 1), ('Decision maker', 0), ('Drone advocate', 0), ('Not checked yet', 55)])) + tbl, 2600)

# ---------------- Activity ----------------
def activity():
    out = ''
    for yr, items in A.ACT:
        rows = ''
        for meta, what, evd, src in items:
            e = f'<span class="lb">{dot(evd[0], evd[1])} · {src}</span><a class="tb" href="#" style="align-self: flex-start; min-height: 32px; font-size: 13px">Quote and source</a>' if evd else ''
            rows += (f'<div style="display: grid; grid-template-columns: 120px minmax(0, 1fr); gap: 16px; padding: 12px 24px; border-top: 1px solid {LINE}">'
                     f'<span class="lb n">{meta.split(" · ")[0]}</span><div style="display: flex; flex-direction: column; gap: 2px"><span class="lb">{meta.split(" · ")[-1]}</span><span>{what}</span>{e}</div></div>')
        out += f'<div style="padding: 12px 24px 4px; border-top: 1px solid {LINE}"><h3>{yr}</h3></div>{rows}'
    tl_ = card(out, title='Activity', tone='accounts', flush=True, sub='14 accepted facts · newest first, not dated last',
               action=f'<a href="V8_AccReview.dc.html" class="tb">62 AI suggestions</a>')
    page('V9_AccActivity', 'Activity', fit(views(['All', 'Dock', 'Money', 'Stage', 'Contact role', 'At an event'])) + tl_, 2600)

# ---------------- Procurement ----------------
def procurement():
    hist = card('<span class="mu">No purchase found in records yet.</span>', title='Purchase history', tone='accounts')
    tend = table(['Notice', 'Status', 'Bid/No-Bid'], [['<b>No open tender for this account.</b>', '', '']], title='Open tenders', tone='accounts', minw=0,
                 howto='Open tenders for this account from TED and the national registers. A person sets Bid/No-Bid.')
    rules = ''.join(f'<div style="display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 12px 0; border-top: 1px solid {LINE}"><div style="display: flex; flex-direction: column; gap: 2px"><b>{s}</b><span class="mu">Not found yet</span></div><button class="tb">Research this country</button></div>'
                    for s in ['Money bands', 'Who decides', 'Frameworks', 'Thresholds', 'Procurement', 'Buying window'])
    country = card(rules, title='Country rules: Belgium', tone='markets', action=A.tl('Open the country', '#'))
    page('V9_AccProcurement', 'Procurement', pairs(hist, tend) + country, 2000)

# ---------------- Sources ----------------
def sources():
    pages = [
     ('Schriftelijke vraag nr. 7-1396', 'senate.be', 'Trusted press', '4 Nov 2026', '2 facts'),
     ('Bewoner gaat inbrekers achterna in Mechelen, duo ingerekend door politie na klopjacht met drone en speurhond | Nieuwsblad', 'nieuwsblad.be', 'Trusted press', '4 Nov 2026', '0'),
     ('Sprekers - Drone Summit', 'Drone Summit', 'Trusted press', '4 Nov 2026', '0'),
     ('Bilan d\'une année de vols pour les drones en Région bruxelloise | safe.brussels', 'safe.brussels', 'Agency\'s own source', '3 Nov 2026', '0'),
     ('Appui Technologique | safe.brussels', 'safe.brussels', 'Agency\'s own source', '3 Nov 2026', '0'),
     ('La Protection civile s\'équipe d\'un “drone” pour avoir une meilleure vision sur les incidents graves | Civiele Veiligheid', 'civieleveiligheid.be', 'Trusted press', '3 Nov 2026', '0'),
     ('Apollo.io', '—', 'Pasted text', '3 Nov 2026', '1 fact'),
    ]
    rows = [[f'<a href="#">{p}</a>', f'<span style="overflow-wrap: anywhere">{pub}</span>', st, f'<span class="n">{sv}</span>', (f'<a href="#">{n}</a>' if n != '0' else n)] for p, pub, st, sv, n in pages]
    types = card(A.bars([('Trusted press', 65), ('Agency\'s own source', 56), ('Weak source', 3), ('Pasted text', 1)], 'accounts') + '<span class="lb">All 125 saved pages</span>', title='Source type', tone='accounts')
    with_ = card('<span>All Belgium sources (333), this account\'s own news watch.</span><a class="tb" href="#" style="align-self: flex-start">Open Research sources</a>', title='Researched with', tone='settings')
    tbl = table(['Page', 'Publisher', 'Source type', 'Saved', 'Facts used on this account ' + help_('Accepted facts on this account that cite this page.')], rows,
                title='Saved pages', tone='accounts', sub='125', right=(4,), minw=0, foot='1–7 of 125, newest saved first')
    page('V9_AccSources', 'Sources', pairs(types, with_) + tbl, 2200)

# ---------------- History ----------------
def history():
    comp = table(['When', 'What changed', 'From', 'To'], [['<span class="n" style="white-space: nowrap">17 Nov 2026</span>', 'Dock stage', 'Not known yet', 'Deployed']],
                 title='Computed changes', tone='accounts', sub='Values the app computes from accepted facts, as checked each night.', minw=0)
    auto = f'<span style="white-space: nowrap">{AI()}Auto-accept</span><div><button class="tb">Undo</button></div>'
    me = 'Devang Kumawat'
    rows = [
     ['17 Nov 2026', 'Lead: status', '—', 'MQL', '—', auto],
     ['17 Nov 2026', 'Contact: email', '—', 'work email, valid', '<a href="#">Saved page</a>', auto],
     ['17 Nov 2026', 'Contact: status', '—', 'Champion', '<a href="#">Saved page</a>', auto],
     ['17 Nov 2026', 'Fact: record', '—', 'DJI Dock 3, Deployed', '<a href="#">Saved page</a>', auto],
     ['6 Nov 2026', 'Fact: evidence', 'Likely', 'Verified', 'By hand', me],
     ['4 Nov 2026', 'Fact: event date', '—', '2024 (depuis le début de l\'année 2024)', '<a href="#">Saved page</a>', me],
     ['4 Nov 2026', 'Fact: record', '—', 'Stage: Deployed', 'By hand', me],
     ['3 Nov 2026', 'SCUBA tier', 'Tier 3', 'Tier 2', 'By hand', me],
    ]
    rows = [[f'<span class="n" style="white-space: nowrap">{r[0]}</span>'] + r[1:] for r in rows]
    hist = table(['When', 'What changed', 'From', 'To', 'Source', 'By'], rows, title='History', tone='accounts', sub='newest first', minw=0, foot='1–8, newest first')
    page('V9_AccHistory', 'History', comp + hist, 2200)

PLANS = [
 ('V9_AccOverview', 'Account record · Overview', 'One column. Every key fact sits in one Details card (12 fields, four even columns, label above value). Below it: Added automatically, the tabs, then the tab\'s cards on one grid: Summary full width, Dock stage beside Gaps to verify, Contacts beside Recent activity.'),
 ('V9_AccContacts', 'Account record · Contacts', 'Same header and Details on every tab. Org chart first: the account at the top, its leadership, then one column per unit named in the contacts\' own titles (Liège, Antwerpen, Logistics and procurement, Dispatch…). Each contact is a small card coloured by contact status: Champion green, Decision maker blue, Drone advocate teal, Not checked yet plain. Below it, quick views by status and the full Contacts table.'),
 ('V9_AccActivity', 'Account record · Activity', 'The timeline becomes one card: a date column on the left, the fact on the right, years as dividers. Quick views filter by kind.'),
 ('V9_AccProcurement', 'Account record · Procurement', 'Purchase history beside Open tenders; Country rules below as one card, one row per rule.'),
 ('V9_AccSources', 'Account record · Sources', 'Source type and Researched with side by side; Saved pages full width.'),
 ('V9_AccHistory', 'Account record · History', 'Computed changes and History, each a full-width table card. Rows written by Auto-accept carry Undo.'),
]

if __name__ == '__main__':
    for fn in [overview, contacts, activity, procurement, sources, history]:
        fn()
    man = [{'file': n + '.dc.html', 'title': t, 'h': SIZES[n], 'plan': p} for n, t, p in PLANS]
    json.dump(man, open(os.path.join(HERE, 'manifest_e.json'), 'w'), indent=1, ensure_ascii=False)
    print(json.dumps(SIZES))
