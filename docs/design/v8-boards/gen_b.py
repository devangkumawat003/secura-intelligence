# V8 boards, group b: Contacts, Events, Markets, Outreach (27 boards).
# Run: python3 gen_b.py  -> writes canvas8/project/V8_*.dc.html and manifest_b.json
# Heights come from heights_b.json (measured with measure.cjs, rounded up to the next 10).
import sys, os, json
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from kit8 import *

OUT = os.path.join(HERE, '..', 'canvas8', 'project')
os.makedirs(OUT, exist_ok=True)
HB = os.path.join(HERE, 'heights_b.json')
HEIGHTS = json.load(open(HB)) if os.path.exists(HB) else {}
MANIFEST = []

def board(name, title, active, crumbs, body, route, plan, sub_active=None, guess=1400):
    h = HEIGHTS.get(name, guess)
    write(os.path.join(OUT, name + '.dc.html'), screen(title, active, crumbs, body, h, sub_active=sub_active))
    sect = active or 'Hidden'
    MANIFEST.append({'file': name + '.dc.html', 'title': f'{sect} · {title}', 'route': route, 'h': h, 'plan': plan})

# ---------- local blocks (kit tokens only) ----------
def empty(title, text, action=''):
    return f'<div style="padding: 20px 0; display: flex; flex-direction: column; gap: 6px; align-items: flex-start"><h3>{title}</h3><span class="mu">{text}</span>{action}</div>'

def etable(cols, etitle, etext, eaction='', **kw):
    """A table card with no rows: the empty state sits inside the card, under the header row."""
    t = table(cols, [], **kw)
    return t.replace('<tbody></tbody>', f'<tbody><tr><td colspan="{len(cols)}">{empty(etitle, etext, eaction)}</td></tr></tbody>')

def kv(items, w=200):
    rows = ''.join(f'<dt class="mu">{a}</dt><dd style="margin: 0">{b}</dd>' for a, b in items)
    return f'<dl style="margin: 0; display: grid; grid-template-columns: {w}px minmax(0, 1fr); gap: 8px 20px">{rows}</dl>'

def status_tag(s):
    return {'Champion': tag('Champion', 'leads'), 'Decision maker': tag('Decision maker', 'accounts'),
            'Drone advocate': tag('Drone advocate', 'contacts'), 'Not relevant': tag('Not relevant')}.get(s, s)

def plist(items):
    """Person list for a related card: [(name, link, role)]."""
    return ''.join(f'<div style="display: flex; flex-direction: column; gap: 2px; padding: 10px 0; border-top: 1px solid {LINE}">{L(n, f, bold=False)}<span class="lb">{r}</span></div>' for n, f, r in items)

def stepper(cur, steps):
    out = ''
    for i, s in enumerate(steps, 1):
        on = i == cur
        circ = f'<span aria-hidden="true" style="width: 24px; height: 24px; border-radius: 50%; border: 1px solid {INK if on else FAINT}; display: inline-flex; align-items: center; justify-content: center; font-size: 13px; color: {INK if on else MUT}">{i}</span>'
        out += f'<span style="display: inline-flex; align-items: center; gap: 8px; min-height: 44px; margin-right: 24px; color: {INK if on else MUT}; font-weight: {600 if on else 400}">{circ}{s}</span>'
    return f'<nav aria-label="Steps" style="display: flex; flex-wrap: wrap">{out}</nav>'

# =====================================================================
# CONTACTS
# =====================================================================
CON = [  # (name, title, account, status) from contacts.jpg
 ('Arnaud Capelle', 'directeur opérationnel de la zone de police Lesse et Lhomme', 'Police zone Lesse et Lhomme (5313)', 'Champion'),
 ('Bert Swijsen', 'zone-commandant', 'Hulpverleningszone Zuid-West Limburg', 'Champion'),
 ('Cédric Lehmann', 'inspecteur principal et responsable de la cellule drone pour la zone', 'Police zone Aiseau-Presles/Châtelet/Farciennes (5331)', 'Champion'),
 ('Christiaan De Ridder', 'adjunct-korpschef', 'Police zone Westkust (5461)', 'Champion'),
 ('Dimitry Van Damme', 'korpschef in Blankenberge', 'Police zone Blankenberge/Zuienkerke (5445)', 'Champion'),
 ('Dirk De Paepe', 'Chief of Police', 'Police zone Lokeren (5434)', 'Champion'),
 ('Dominique Debrauwere', 'commissaire-divisionnaire', "Police zone du Val de l'Escaut (5320)", 'Champion'),
 ('Fabrice Curto', 'korpschef a.i', 'Police zone Sint-Truiden-Gingelom-Nieuwerkerken (5376)', 'Champion'),
 ('Geert Verheyen', 'korpschef', 'Police zone CARMA (5909)', 'Champion'),
 ('Hans Hoskens', 'waarnemend zonechef', 'Police zone Noorderkempen (5363)', 'Champion'),
 ('Jean-Michel Joseph', 'chef de zone', 'Police zone Mouscron (5317)', 'Champion'),
 ('Jean-Yves Schul', 'le Chef de la Zone de Police de Gaume', 'Police zone Gaume (5299)', 'Champion'),
 ("Koen D'Hondt", 'hoofdcommissaris en korpschef', 'Police zone Schelde-Leie (5419)', 'Champion'),
 ('Nicolas Tuts', 'chef d\'unité de la Protection civile de Crisnée', 'Civil Protection', 'Champion'),
 ('Olivier Dorme', 'zonecommandant', 'Brandweer Fluvia', 'Champion'),
 ('Pascal Neyman', 'commissaire divisionnaire', 'Police zone Nivelles-Genappe (5267)', 'Champion'),
 ('Patrice De Mets', 'korpschef', 'Police zone Geraardsbergen/Lierde (5428)', 'Champion'),
 ('Philip Pirard', 'Chief of Police', 'Police zone Limburg Regio Hoofdstad (5907)', 'Champion'),
 ('Sébastien Dauchy', 'chef de corps', 'Police zone Mouscron (5317)', 'Champion'),
 ('Sébastien Joris', 'directeur coordinateur de la police fédérale de Liège', 'Belgian Federal Police', 'Champion'),
 ('Stijn Samyn', 'het hoofd van het droneteam', 'Police zone Polder (5460)', 'Champion'),
 ('Annick De Ridder', 'Vice-Mayor of the City of Antwerp and President of the board of directors of Port of Antwerp-Bruges', 'Port of Antwerp-Bruges', 'Decision maker'),
 ('Dirk Claes', 'korpschef', 'Police zone Bilzen-Hoeselt-Riemst (5381)', 'Decision maker'),
 ('Dominic Knapen', 'van de brandweer in Genk', 'Brandweerzone Oost-Limburg', 'Decision maker'),
 ('Jacques Vandermeiren', 'CEO Port of Antwerp-Bruges', 'Port of Antwerp-Bruges', 'Decision maker'),
 ('Jean-Marc Delrot', 'chef de corps', 'Police zone Boraine (5327)', 'Decision maker'),
]

def contacts_list():
    rows = [[L(n, 'V8_Contact' if n == 'Sébastien Joris' else '#'), t, f'<a href="#">{a}</a>', status_tag(s), '<span class="mu">Not found</span>', '<span class="mu">Not dated</span>', '<span class="mu">No event known</span>'] for n, t, a, s in CON]
    body = page_header('Contacts', '1,117 people named on saved pages, with their public work role. Professional information only.', '<button class="btn">Add contact</button>')
    body += views([('At Tier 1–2 accounts', 237), 'Champions', 'Decision makers', ('All', '1,117')], 3)
    body += filters(['Country', 'Account', 'Status'])
    body += table(['Name', 'Title', 'Account', 'Status ' + help_('Champion, Decision maker, Drone advocate or Not relevant'), 'Email', 'Role last confirmed', 'Where to meet'], rows,
                  title='All contacts', tone='contacts', sub='1,117', select=True, minw=1000, foot=f'1–{len(CON)} of 1,117, Champions first, then Decision makers')
    board('V8_Contacts', 'Contacts', 'Contacts', [('Contacts', None)], body, '/contacts',
          'The contacts table moves into a card with a title row and a footer. Champion and Decision maker tags take their colours. Quick views, filters and columns stay as they are.', guess=2400)

CTABS = [('Overview', 'V8_Contact'), ('Activity', 'V8_ContactActivity'), ('History', 'V8_ContactHistory')]
JORIS_COLL = [('Nathalie Faket', 'V8_Person', 'Diensthoofd Personeel en Logistiek'), ('Amber Maes', '#', 'Dispatcher Meldkamer'),
              ('An Gaukema', '#', 'Hoofdcommissaris-Directeur Operaties CSD Antwerpen'), ('Arnaud Corblin', '#', 'Membre Calltaker/Dispatcher'),
              ('Caroline Huens', '#', 'Diensthoofd Sicad (noodcentrale 101 en Arrondissementeel Informatiekruispunt) Limburg'), ('Charlotte Boccart', '#', 'Logistique et Marchés Publics')]

def contact_head(name, title, status_word, status_value, undo=False):
    head = record_header(name, f'{title} at <a href="#">Belgian Federal Police</a>, Belgium',
                         '<button class="pri">Confirm status</button><button class="btn">Block</button>', f'{status_word} No email or phone yet')
    note = (f'<span style="display: flex; align-items: center; gap: 12px; flex-wrap: wrap">{AI()}Set automatically, 16 Nov 2026<button class="tb" style="font-size: 13px">Undo</button></span>' if undo else '')
    kf = keyfields([('Status ' + help_('Champion, Decision maker, Drone advocate or Not relevant'), status_value, note), ('Email', 'Not found', ''), ('Role last confirmed', 'Not dated', ''), ('Where to meet', 'No event', 'None known')])
    return head + kf

def contact_overview(role, colleagues, coll_title):
    left = section('Summary', f'<span class="mu">{AI()}Not written yet</span>')
    left += section('Facts', '<span class="mu">No facts about this person yet.</span>')
    left += section('Next step', '<span>Find a work email on a public page, then confirm the status.</span>', '<button class="tb">Ask agent to find</button>')
    left += section('Employment history', f'<div style="display: flex; flex-direction: column; gap: 2px"><span>{role} · <a href="#">Belgian Federal Police</a></span><span class="lb">Dates not known</span></div>')
    left += section('Events', '<span class="mu">No event appearances recorded.</span>')
    right = card(plist(colleagues), title=coll_title, tone='contacts', sub=str(len(colleagues)))
    return two(left, right)

def contact_pages():
    role = 'directeur coordinateur de la police fédérale de Liège'
    # Overview with the decision 23 line
    body = contact_head('Sébastien Joris', role, 'Champion.', tag('Champion', 'leads'), undo=True)
    body += tabs(CTABS, 'Overview') + contact_overview(role, JORIS_COLL, 'Colleagues at Belgian Federal Police')
    board('V8_Contact', 'Contact record', 'Contacts', [('Contacts', 'V8_Contacts'), ('Sébastien Joris', None)], body, '/contacts/[id]',
          'Status shows the Champion tag in its colour. When the Auto-accept job set the status, a small line under it says "Set automatically, 16 Nov 2026" with Undo. Colleagues sit in a card.', guess=1300)
    # Activity
    body = contact_head('Sébastien Joris', role, 'Champion.', tag('Champion', 'leads')) + tabs(CTABS, 'Activity')
    body += card(empty('Nothing recorded for this person yet.', 'Accepted facts, event appearances and warm paths from our CRM show here.'),
                 title='Activity', tone='contacts', sub='Everything recorded about this person, newest first: accepted facts, event appearances and warm paths from our CRM.')
    board('V8_ContactActivity', 'Contact record · Activity', 'Contacts', [('Contacts', 'V8_Contacts'), ('Sébastien Joris', None)], body, '/contacts/[id]/activity',
          'The activity list sits in a card with its description as the card subtitle. Status shows the Champion tag in its colour. The empty state keeps its wording.', guess=1000)
    # History
    hrows = ''.join(f'''<div style="display: grid; grid-template-columns: 16px minmax(0, 1fr); gap: 12px; padding: 12px 24px; border-top: 1px solid {LINE}">
<span aria-hidden="true" style="width: 9px; height: 9px; border-radius: 50%; border: 2px solid {TONES['contacts'][0]}; margin-top: 6px; box-sizing: border-box"></span>
<div style="display: flex; flex-direction: column; gap: 2px"><span class="lb">{d}</span><span>{w}</span><span class="lb">{m}</span></div></div>''' for d, w, m in [
        ('3 Nov 2026', 'Record changed', 'p3-test-approver@flytbase.com, 3 Nov 2026'),
        ('3 Nov 2026', 'Record changed', 'p3-test-approver@flytbase.com, 3 Nov 2026')])
    body = contact_head('Sébastien Joris', role, 'Champion.', tag('Champion', 'leads')) + tabs(CTABS, 'History')
    body += card(f'<h3 style="padding: 8px 24px">2026</h3>{hrows}', title='History', tone='contacts', flush=True, sub='Newest first')
    board('V8_ContactHistory', 'Contact record · History', 'Contacts', [('Contacts', 'V8_Contacts'), ('Sébastien Joris', None)], body, '/contacts/[id]/history',
          'The change list moves into a card, grouped by year, newest first. Status shows the Champion tag in its colour.', guess=1000)
    # /people/[id]: the same record page; the screenshot shows Nathalie Faket
    nat_coll = [('Sébastien Joris', 'V8_Contact', role)] + JORIS_COLL[1:]
    body = contact_head('Nathalie Faket', 'Diensthoofd Personeel en Logistiek', 'Not checked yet.', 'Not checked yet')
    body += tabs([('Overview', 'V8_Person'), ('Activity', '#'), ('History', '#')], 'Overview') + contact_overview('Diensthoofd Personeel en Logistiek', nat_coll, 'Colleagues at Belgian Federal Police')
    board('V8_Person', 'Contact record (people address)', 'Contacts', [('Contacts', 'V8_Contacts'), ('Nathalie Faket', None)], body, '/people/[id]',
          'The old people address opens the same contact record. Colleagues sit in a card with the Contacts colour. A status not checked yet stays plain text.', guess=1300)

# =====================================================================
# EVENTS
# =====================================================================
def events_list():
    up = [[L('Milipol Qatar 2026'), '<span class="n">2026</span>', 'Doha, Qatar', f'<span class="mu">{AI()}Not written yet</span>', 'Not decided'],
          [L('Infopol Xpo 2028', 'V8_Edition'), '<span class="n">25 Apr 2028</span>', 'Kortrijk, Belgium', f'<span class="mu">{AI()}Not written yet</span>', 'Not decided']]
    ser = [(L('Dronevision'), '1', '3 agencies', '<a href="#">1</a>'), (L('NestGen'), '1', '1 agency', '<a href="#">1</a>'),
           (L('Infopol Xpo', 'V8_Series'), '2', '7 agencies', '0'), (L('Tien jaar UAS State Operator'), '1', '3 agencies', '0'),
           (L('Missing Children Europe'), '1', '1 agency', '0'), (L('World Police Summit'), '1', '1 agency', '0'),
           (L('Milipol Qatar'), '1', '<span class="mu">None</span>', '0')]
    srows = [[n, 'Yearly', e, a, c, '0', '0'] for n, e, a, c in ser]
    body = page_header('Events', 'Where our accounts speak, exhibit and attend. Upcoming editions first, then every series.', '<button class="pri">Add event</button>')
    body += table(['Edition', 'Date', 'Place', 'Why go', 'Go/No-Go'], up, title='Upcoming editions', tone='events', minw=900, foot='Soonest first, dates not found last')
    body += table(['Series', 'Cadence', 'Editions', 'Our accounts last time', 'Champions ' + help_('Champions at accounts that attended the last edition'), 'Leads', 'Customers'], srows,
                  title='Series', tone='events', minw=900, right=(2, 4, 5, 6), foot='1–7 of 7, sorted by champions, then leads',
                  howto='Counts come from the last edition of each series. Programme and exhibitor lists come in as pasted text or files when an event app cannot be read.')
    board('V8_Events', 'Events', 'Events', [('Events', None)], body, '/events',
          'Upcoming editions and Series each move into a card with the Events colour, and the headings become the card titles. Test records are left out of the board. Counts are right-aligned.', guess=1300)

ED_TABS = [('Overview', 'V8_Edition'), ('Programme', 'V8_EditionProgramme'), ('Exhibitors', 'V8_EditionExhibitors'), ('Attendees', 'V8_EditionAttendees'), ('Meetings', 'V8_EditionMeetings'), ('Outcome', 'V8_EditionOutcome')]
EXH = [('Police zone VLAS', 'Demo drone team', None), ('Brandweer Fluvia', 'Rescue in safe conditions demo', 'Citymesh'),
       ('Hulpverleningszone Westhoek', 'Command post operations', None), ('Brandweerzone Midwest', 'Multi-agency coordination', 'Citymesh'),
       ('Belgian Federal Police', 'Railway police and emergency planning', None), ('Civil Protection', 'Detecting and fighting hazardous substances', None),
       ('Belgian Defence', 'Explosive ordnance disposal capabilities', None)]

def edition(tab, name, content, related, route, plan, guess=1300):
    head = record_header('Infopol Xpo 2028', '25 Apr 2028, Kortrijk, Belgium, <a href="V8_Series.dc.html">Series: Infopol Xpo</a>', '<button class="pri">Decide Go/No-Go</button>', 'Confirmed · Go/No-Go not decided')
    kf = keyfields([('Agencies last time', '7', 'Presented in 2026'), ('With a dock', '2', 'Citymesh fire zones'), ('Our contacts expected', '0', 'Programme not published'), ('Call for speakers closes', 'Not found', 'Last day to propose a talk. Ask the organiser')])
    title = 'Edition record' + ('' if tab == 'Overview' else ' · ' + tab)
    board(name, title, 'Events', [('Events', 'V8_Events'), ('Infopol Xpo 2028', None)], head + kf + tabs(ED_TABS, tab) + two(content, related), route, plan, guess=guess)

def edition_pages():
    part = kv([('Go/No-Go', 'Not decided'), ('How will we take part?', 'Undecided'), ('Owner', 'Not set'), ('Budget', 'Not set')], 220)
    part += '<span class="lb">After you choose, you set who is responsible and the budget. Results (accounts met, meetings, deals moved) are logged on the Outcome tab after the event.</span>'
    exh_names = ''.join(f'<span>{L(a, bold=False)}</span>' for a, _, _ in EXH)
    edition('Overview', 'V8_Edition',
            section('Why go', f'<span class="mu">{AI()}Not written yet</span>', '<button class="tb">Write now</button>') + card(part, title='Our participation', tone='events'),
            rel('Exhibitors in 2026', '7', exh_names), '/events/[id]',
            'Our participation sits in a card with the Events colour. The board shows Infopol Xpo 2028, a real edition, instead of an empty test record. Exhibitors from the 2026 edition fill the side list.')
    edition('Programme', 'V8_EditionProgramme',
            card(empty('Not published yet', 'The organiser has not published the 2028 programme. A saved search on its site adds it when it appears; a pasted programme or PDF also works.',
                       '<a class="btn" href="#">Add programme as a page</a>'), title='Programme', tone='events'),
            rel('Last edition', '', '<span>2026: 7 agencies presented</span><a class="tb" href="V8_EditionExhibitors.dc.html">Exhibitors</a>'), '/events/[id]/programme',
            'The programme section sits in a card with the Events colour. The empty state keeps its wording and its one button. The side list points to the 2026 exhibitors.')
    rows = [[L(a), w, (dot(d, 'verified') if d else '<span class="mu">None found</span>')] for a, w, d in EXH]
    edition('Exhibitors', 'V8_EditionExhibitors',
            table(['Account', 'What they showed', 'Dock'], rows, title='Exhibitors', tone='events', sub='2026 edition; the 2028 list is not published yet', minw=640, foot='7 agencies at the 2026 edition'),
            rel('With a dock', '2', '<span>Brandweer Fluvia</span><span>Brandweerzone Midwest</span><span class="lb">Both run Citymesh docks</span><a class="tb" href="V8_CountryBEMarket.dc.html">Belgium market</a>'),
            '/events/[id]/exhibitors',
            'Exhibitors move into a table card, filled with the 7 agencies from the 2026 edition. A Verified dock shows a green dot. The side list names the two with a dock.', guess=1350)
    edition('Attendees', 'V8_EditionAttendees',
            etable(['Contact', 'Account', 'Role at the event', 'Status'], 'No attendees known yet', 'Attendees come from the programme, a registration list or the team. Our contacts and target accounts are flagged when they appear.',
                   title='Attendees', tone='events', action='<button class="btn">Add attendees</button>', minw=640),
            rel('Target accounts expected', '0', '<span class="mu">None known yet</span>'), '/events/[id]/attendees',
            'The attendees table sits in a card, with Add attendees in the card title row. No attendee is known for any edition yet, so the empty state keeps its wording.')
    edition('Meetings', 'V8_EditionMeetings',
            etable(['Contact', 'Account', 'When', 'Owner', 'Goal', 'Status'], 'No meetings planned', 'The team adds meetings before or during the event. Each one links to the contact and shows on the account Activity.',
                   title='Meetings', tone='events', action='<button class="btn">Add meeting</button>', minw=640),
            rel('Who to meet', '2', '<span>Brandweer Fluvia</span><span>Brandweerzone Midwest</span><span class="lb">Exhibited last time, with a dock</span>'), '/events/[id]/meetings',
            'The meetings table sits in a card, with Add meeting in the card title row. No meeting is logged yet, so the empty state stays. The side list suggests who to meet.')
    roi = kv([('Cost', 'From the budget set at Go/No-Go'), ('Accounts met', 'From meetings logged at the event'), ('Activity since', 'New contacts, stage changes and inbound requests from those accounts'), ('Inbound requests', 'Requests that name this event as the source')])
    edition('Outcome', 'V8_EditionOutcome',
            card(roi, title='Event ROI', tone='events', sub='Shown after the event, and only if the Go/No-Go is Attend, Exhibit, Speak or Sponsor. It compares what we spent with what came back.')
            + section('Status', empty('Not started', 'The Go/No-Go is not decided, so there is nothing to measure yet.')),
            rel('Previous edition', '', '<span class="mu">2026: Secura did not attend, so there is no ROI.</span>'), '/events/[id]/outcome',
            'Event ROI sits in a card with the Events colour; its explanation becomes the card subtitle. Status keeps its empty state.')

def communities():
    body = '<header><h1>Communities</h1></header>'
    body += etable(['Community', 'Champions (Tier 1)', 'Leads', 'Customers', 'Target accounts attending', 'Members'], 'No communities yet.', 'Add one on a person\'s page.',
                   title='All communities', tone='events', minw=900)
    board('V8_Communities', 'Communities', 'Events', [('Events', 'V8_Events'), ('Communities', None)], body, '/events/communities',
          'The communities table moves into a card with the Events colour. No community is recorded yet, so the empty state keeps its wording.', guess=800)

def series():
    eds = [[L('Infopol Xpo 2028', 'V8_Edition'), '<span class="n">25 Apr 2028</span>', 'Confirmed', '<span class="mu">Not published yet</span>', 'Not decided'],
           ['<b>Infopol Xpo 2026</b>', '<span class="n">28 Apr 2026</span>', 'Past', '<span class="n">7</span> presented', '<span class="mu">Secura did not attend</span>']]
    head = record_header('Infopol Xpo', 'Event series, yearly', '<button class="btn">Add edition</button>', 'Next edition expected: 25 Apr 2028')
    kf = keyfields([('Editions', '2', 'In our records'), ('Next edition', '25 Apr 2028', 'Confirmed'), ('Agencies last time', '7', 'Presented in 2026'), ('Repeat attendees ' + help_('Contacts seen at two or more editions'), '0', 'Across editions')])
    left = table(['Edition', 'Date', 'Status', 'Agencies there', 'Go/No-Go'], eds, title='Editions', tone='events', minw=640, foot='Newest first')
    left += card(empty('None yet', 'A contact who attends two or more editions shows here.'), title='Repeat attendees', tone='contacts', sub='Contacts seen at two or more editions of this event.')
    body = head + kf + two(left, rel('Organiser', '', '<span class="mu">Not found yet</span>'))
    board('V8_Series', 'Event series', 'Events', [('Events', 'V8_Events'), ('Infopol Xpo', None)], body, '/events/series/[id]',
          'Editions move into a table card with the Events colour; Repeat attendees sits in a card with the Contacts colour. The board shows the Infopol Xpo series with its 2026 and 2028 editions.', guess=1100)

# =====================================================================
# MARKETS
# =====================================================================
MTABS = lambda on: tabs([('Countries', 'V8_Markets'), ('Messaging matrix', 'V8_Messaging'), ('Reports', 'V8_MarketsReports')], on)
# (name, col, row, priority, docks) from markets.jpg
TILES = [('Iceland', 0, 0, 'M', 1), ('Norway', 4, 0, 'H', 4), ('Sweden', 5, 0, 'M', 1), ('Finland', 6, 0, 'L', 2), ('Estonia', 7, 0, None, 0),
 ('Ireland', 1, 1, 'M', 1), ('United Kingdom', 2, 1, 'H', 7), ('Denmark', 4, 1, None, 0), ('Latvia', 7, 1, None, 0),
 ('Netherlands', 3, 2, 'M', 4), ('Germany', 4, 2, 'M', 5), ('Poland', 5, 2, 'H', 3), ('Lithuania', 7, 2, 'L', 1),
 ('Belgium', 2, 3, 'H', 16), ('Luxembourg', 3, 3, None, 0), ('Czechia', 5, 3, 'M', 1), ('Slovakia', 6, 3, 'M', 1), ('Ukraine', 7, 3, None, 0),
 ('France', 2, 4, 'L', 2), ('Switzerland', 3, 4, None, 0), ('Liechtenstein', 4, 4, None, 0), ('Austria', 5, 4, None, 0), ('Hungary', 6, 4, None, 0), ('Romania', 7, 4, None, 0), ('Moldova', 8, 4, None, 0),
 ('Portugal', 0, 5, 'M', 1), ('Spain', 1, 5, 'M', 4), ('Andorra', 2, 5, None, 0), ('Monaco', 3, 5, None, 0), ('Slovenia', 5, 5, None, 0), ('Croatia', 6, 5, 'M', 1), ('Serbia', 7, 5, None, 0), ('Bulgaria', 8, 5, None, 0),
 ('San Marino', 3, 6, None, 0), ('Italy', 4, 6, 'M', 1), ('Bosnia and Herzegovina', 6, 6, None, 0), ('Montenegro', 7, 6, None, 0), ('Kosovo', 8, 6, None, 0),
 ('Vatican City', 3, 7, None, 0), ('Malta', 4, 7, None, 0), ('Albania', 7, 7, None, 0), ('North Macedonia', 8, 7, None, 0), ('Turkey', 9, 7, None, 0),
 ('Greece', 8, 8, None, 0), ('Cyprus', 9, 8, None, 0)]
PFILL = {'H': (SEQ[0], '#FFFFFF'), 'M': (SEQ[1], '#FFFFFF'), 'L': (SEQ[3], INK), None: ('#FFFFFF', MUT)}

def tile_map():
    t = ''
    for n, c, r, p, d in TILES:
        bg, fg = PFILL[p]
        bd = f'border: 1px solid {LINE}' if p is None else f'border: 1px solid {bg}'
        cnt = f'<span style="font-size: 13px; line-height: 18px; color: {fg}">{d} with a dock</span>' if d else ''
        href = 'V8_CountryBE.dc.html' if n == 'Belgium' else '#'
        t += f'<a href="{href}" style="grid-column: {c + 1}; grid-row: {r + 1}; background: {bg}; {bd}; border-radius: 6px; padding: 6px 8px; min-height: 64px; box-sizing: border-box; display: flex; flex-direction: column; justify-content: space-between; text-decoration: none; color: {fg}"><span style="font-size: 13px; line-height: 16px; font-weight: 600">{n}</span>{cnt}</a>'
    grid_ = f'<div role="list" aria-label="Map of countries" style="display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); grid-auto-rows: 64px; gap: 4px">{t}</div>'
    sw = lambda c, b=None: f'<span aria-hidden="true" style="display: inline-block; width: 10px; height: 10px; border-radius: 2px; background: {c}; {"border: 1px solid " + b if b else ""}; margin-right: 6px; box-sizing: border-box"></span>'
    leg = f'<div class="lb" style="display: flex; gap: 16px; flex-wrap: wrap"><span>{sw(SEQ[0])}High 4</span><span>{sw(SEQ[1])}Medium 11</span><span>{sw(SEQ[3])}Low 3</span><span>{sw("#FFFFFF", FAINT)}No dock found 27</span></div>'
    return leg + grid_ + '<span class="lb">Open a country for its record. The table below has every number.</span>'

DOCKSEG = [('DJI dock, verified', SEQ[0]), ('DJI dock, not Verified yet', SEQ[1]), ('Dock, maker not named', SEQ[2]), ('Competitor dock', SEQ[3])]
W = lambda t: f'<span style="white-space: normal; display: inline-block; max-width: 110px">{t}</span>'
def mini(parts):
    tot = sum(parts) or 1
    seg = ''.join(f'<span style="width: {v / tot * 100:.1f}%; background: {DOCKSEG[i][1]}"></span>' for i, v in enumerate(parts) if v)
    return f'<span aria-hidden="true" style="display: inline-flex; width: 104px; height: 8px; border-radius: 4px; overflow: hidden; background: {FILL}; vertical-align: middle; margin-left: 10px">{seg}</span>'

def markets():
    C = [  # (country, priority, parts [verified, not verified, maker not named, competitor], known DJI, competitor, tenders, why)
     ('Belgium', 'High', [2, 0, 3, 11], 2, 11, 3, '2 Verified DJI docks (1 set by hand), 3 open dock tenders'),
     ('United Kingdom', 'High', [2, 2, 3, 0], 4, 0, 0, '2 Verified DJI docks; no legally binding rule'),
     ('Norway', 'High', [3, 0, 1, 0], 3, 0, 0, '3 Verified DJI docks; no legally binding rule'),
     ('Poland', 'High', [2, 1, 0, 0], 3, 0, 0, '2 Verified DJI docks; no legally binding rule'),
     ('Germany', 'Medium', [0, 2, 2, 1], 2, 1, 0, '2 DJI docks, none Verified'),
     ('Netherlands', 'Medium', [1, 2, 0, 1], 3, 1, 0, '1 Verified DJI dock, 2 not Verified yet'),
     ('Spain', 'Medium', [1, 3, 0, 0], 4, 0, 0, '1 Verified DJI dock, 3 not Verified yet'),
     ('Croatia', 'Medium', [0, 1, 0, 0], 1, 0, 0, '1 DJI dock, not Verified yet'),
     ('Czechia', 'Medium', [1, 0, 0, 0], 1, 0, 0, '1 Verified DJI dock')]
    rows = [[L(n, 'V8_CountryBE' if n == 'Belgium' else '#'), f'<div style="display: flex; flex-direction: column; align-items: flex-start">{p}<button class="tb" style="font-size: 13px">Override priority</button></div>',
             f'<span class="n">{sum(parts)}</span>{mini(parts)}', f'{k}', f'{c}', f'{t}', '<span class="mu">None found</span>', f'<div style="min-width: 230px">{w}</div>'] for n, p, parts, k, c, t, w in C]
    leg = '<div class="lb" style="display: flex; gap: 16px; flex-wrap: wrap">' + ''.join(f'<span><span aria-hidden="true" style="display: inline-block; width: 10px; height: 10px; border-radius: 2px; background: {c}; margin-right: 6px"></span>{l}</span>' for l, c in DOCKSEG) + '</div>'
    body = page_header('Markets', 'Which countries to work first, from accepted facts. Priority follows a proposed rule; a person can set any country by hand.', '<button class="btn">Export</button>')
    body += MTABS('Countries')
    body += views([('All', 45), ('High', 4), ('Medium', 11), ('Low', 3), ('No dock found', 27)], 0)
    body += card(tile_map(), title='Map', tone='markets', sub='Each square is a country, placed roughly where it sits in Europe')
    body += table(['Country', 'Priority ' + help_('High: 2 or more Verified DJI docks and no binding rule. Medium: at least 1 DJI dock and no police or fire ban. Low: otherwise.'),
                   'Accounts with a dock ' + help_('Accounts with any dock fact, split by maker'), W('Accounts with known DJI Docks'), W('Competitor docks'), W('Open dock tenders'), W('Rules on Chinese drones'), 'Why'],
                  rows, title='Countries', tone='markets', action=leg, minw=1060, right=(3, 4, 5), foot='1–9 of 45, sorted by priority, then accounts with a dock')
    board('V8_Markets', 'Markets', 'Markets', [('Markets', None)], body, '/markets',
          'The map tiles take the blue ramp: High darkest, Medium mid, Low light, no dock white with a hairline. The map and the country table each sit in a card, and the stacked dock bars use the same ramp.', guess=2000)

def messaging():
    M = [('Belgium', 'N', 'N', 'E'), ('United Kingdom', 'N', 'E', 'E'), ('Norway', 'N', 'N', 'E'), ('Poland', 'E', 'N', 'N'), ('Germany', 'N', 'N', 'E'),
         ('Netherlands', 'E', 'N', 'N'), ('Spain', 'N', 'E', 'N'), ('Croatia', 'E', 'E', 'N'), ('Czechia', 'E', 'E', 'N'), ('Iceland', 'N', 'E', 'E'),
         ('Ireland', 'E', 'N', 'E'), ('Italy', 'E', 'E', 'N'), ('Portugal', 'N', 'E', 'E'), ('Slovakia', 'E', 'N', 'E'), ('Sweden', 'N', 'E', 'E'),
         ('Finland', 'N', 'E', 'E'), ('France', 'E', 'N', 'E'), ('Lithuania', 'E', 'E', 'N')]
    w = {'N': '<span class="mu">Not set yet</span>', 'E': '<span class="mu">No evidence yet</span>'}
    rows = [[L(c, 'V8_CountryBE' if c == 'Belgium' else '#'), w[a], w[b], w[d]] for c, a, b, d in M]
    body = page_header('Markets', 'Which message to lead with, per country and agency type. Open a cell to see the fact behind it.', '<button class="btn">Edit cells</button>')
    body += MTABS('Messaging matrix')
    body += card('<h3>No playbooks yet.</h3><span>Marketing writes the playbook first; then pick it here. <a href="V8_PlaybookNew.dc.html">New playbook</a></span>', tone='outreach')
    body += table(['Country', 'Police', 'Fire', 'Other public bodies'], rows, title='Messaging matrix', tone='markets', minw=900, foot='18 countries with a dock, sorted by priority',
                  howto='Each cell is the playbook to lead with for that country and agency type. Not set yet: accepted facts exist, but no playbook is picked. No evidence yet: no accepted fact for that pair.')
    board('V8_Messaging', 'Messaging matrix', 'Markets', [('Markets', 'V8_Markets'), ('Messaging matrix', None)], body, '/markets/messaging',
          'The matrix moves into a table card with the Markets colour. The "No playbooks yet" notice stays above it as a plain card. Cell words keep their wording.', guess=1500)

def reports():
    body = page_header('Markets', 'Reports built from accepted facts, dated and kept.', '<button class="pri">Build report</button>')
    body += MTABS('Reports')
    body += card('<span>Build report records a request. The report generator (<code>scripts/research/report-eu/run.sh</code>) builds the file from the database and uploads it here as a new Ready version.</span>')
    body += table(['Report', 'Covers', 'Built', 'Status', 'File'], [[L('Europe DJI Dock Leads'), 'Europe', '<span class="n">9 Nov 2026</span>', dot('Ready', 'ok'), '<a href="#">europe-dji-dock-leads.html</a>']],
                  title='Reports', tone='markets', minw=760, foot='Newest first',
                  howto='Reports use accepted facts only. Each build is dated and kept, so two versions can be compared line by line.')
    body += section('What changed since the last version', '<span class="mu">Not written yet</span>')
    board('V8_MarketsReports', 'Reports', 'Markets', [('Markets', 'V8_Markets'), ('Reports', None)], body, '/markets/reports',
          'The reports table moves into a card with the Markets colour, filled with the Europe DJI Dock Leads report built on 9 Nov 2026. Ready shows a green dot.', guess=1000)

# ---------- Country: Belgium ----------
BE_TABS = [('Overview', 'V8_CountryBE'), ('Procurement rules', 'V8_CountryBEProcurement'), ('Flight rules', 'V8_CountryBEFlight'), ('Market', 'V8_CountryBEMarket'), ('Sources', 'V8_CountryBESources')]
def be_head(tab):
    head = record_header('Belgium', '256 accounts · research files from 10 Nov 2026', '<button class="tb">Override priority</button><button class="btn">Research this country</button>',
                         'High priority: 2 Verified DJI docks (1 set by hand), 3 open dock tenders')
    kf = keyfields([('Accounts', '256', '16 with a dock'), ('Accounts with known DJI Docks', '2', '2 Verified, 1 set by hand'), ('Competitor docks', '11', ''),
                    ('Open dock tenders', '3', ''), ('Rules on Chinese drones ' + help_('A national rule on buying or flying Chinese-made drones'), 'None found', '')])
    return head + kf + tabs(BE_TABS, tab)

def fact(label, text, quote, src, accept=True):
    q = f'<span class="lb">"{quote}" · <a href="#">{src}</a></span>' if quote else ''
    b = '<div style="display: flex; gap: 8px; margin-top: 4px"><button class="btn">Accept</button><button class="btn">Reject</button></div>' if accept else ''
    return f'''<div style="display: grid; grid-template-columns: 200px minmax(0, 1fr); gap: 4px 24px; padding: 16px 24px; border-top: 1px solid {LINE}">
<span style="font-weight: 500">{label}</span><div style="display: flex; flex-direction: column; gap: 4px; min-width: 0; overflow-wrap: anywhere"><span>{text}</span>{q}<span class="lb">{"Pending review · Source: Import" if accept else ""}</span>{b}</div></div>'''

def country_be():
    basics = fact('EU and EEA', 'EU member', '', '', accept=False)
    basics += fact('Reforms in the last 5 years', 'Police reform: law of 25 May 2026 (passed 13 May, published 22 Jun, in force ten days after publication). The police council is abolished and the police college takes all its powers (budget, staff, korpschef, safety plan, procurement); it meets "minstens tienmaal per jaar"; municipal councils take note of the budget, vote the dotations and get a yearly report; single-municipality zones get legal personality; the korpschef mandate is 5 years, renewable once. The last police councils met in June 2026 (Pajottenland, 22 Jun).',
                   'minstens tienmaal per jaar', 'GD&amp;A Advocaten')
    basics += fact('Reforms in the last 5 years', "Fire funding in Wallonia: the provinces take over the municipalities' share step by step, 15% in 2026, 100% in 2030.",
                   'Et en 2030, à 100% de sorte que la contribution des communes aux zones de secours deviendra alors nulle.', 'GW-François DESQUESNES')
    at = [('Local police', 175), ('Fire', 35), ('Emergency management', 13), ('Port authority', 5), ('Corrections', 5), ('Regional government', 4), ('Municipality', 4), ('EMS', 3),
          ('Airport operator', 2), ('Ministry of interior', 2), ('Search and rescue', 2), ('National police', 2), ('Environment agency', 2), ('Ministry of defence', 1), ('Customs', 1)]
    chinese = fact('Chinese drones', 'Federal Police: "Sinds 2020 heeft de federale politie 48 drones van Chinese makelij aangekocht"; buying them is "het resultaat van een afweging tussen het bekende risico op cyberveiligheid en hun prestaties"; since 2021 "een nota van de Algemene Directie van de bestuurlijke politie" applies to every use of Chinese drones (answer published 5 Nov 2025).',
                   'het resultaat van een afweging tussen het bekende risico op cyberveiligheid en hun prestaties', 'dekamer.be')
    body = be_head('Overview')
    body += section('Summary', f'<span class="mu">{AI()}Not written yet</span>')
    body += card(basics, title='Country basics', tone='markets', flush=True, action='<button class="btn">Add a fact</button>', sub='The background facts that rarely change. Read them before working this country.')
    body += table(['Agency type', 'Accounts'], [[a, f'{n}'] for a, n in at], title='Agency types', tone='accounts', minw=520, right=(1,), foot='256 accounts, most first')
    body += card(chinese, title='Rules on Chinese drones', tone='markets', flush=True, action='<button class="btn">Add a fact</button>')
    board('V8_CountryBE', 'Belgium', 'Markets', [('Markets', 'V8_Markets'), ('Belgium', None)], body, '/countries/[code]',
          'Country basics and Rules on Chinese drones each sit in a card, with Add a fact in the title row. Agency types becomes a table card with right-aligned counts. Pending facts keep Accept and Reject.', guess=2600)

def country_be_market():
    dji = [[L('Police zone CARMA (5909)'), 'DJI', dot('Verified', 'verified'), 'Deployed', ''],
           [L('Police zone Westkust (5461)'), 'DJI', dot('Verified', 'verified') + sub('Set by hand'), 'Pilot', '']]
    mnn = [[L('Hilfeleistungszone der DG'), 'Dock', dot('Likely', 'likely'), 'Not known yet', ''],
           [L('Police zone Brasschaat (5352)'), 'Dock', dot('Verified', 'verified'), 'Intent', ''],
           [L('Police zone Dendermonde (5443)'), 'Dock', dot('Verified', 'verified'), 'Pilot', '']]
    CM = [('Brandweer Fluvia', 'Citymesh', 'verified', 'Expanded'), ('Brandweer Vlaamse Ardennen', 'Citymesh, 4 docks', 'verified', 'Not known yet'),
          ('Brandweerzone Midwest', 'Citymesh', 'verified', 'Not known yet'), ('Brandweerzone Oost-Limburg', 'Citymesh', 'likely', 'Pilot'),
          ('Brandweerzone Vlaams-Brabant West', 'Citymesh, 4 docks', 'verified', 'Not known yet'), ('Hulpverleningszone 1', 'Citymesh', 'disagree', 'Not known yet'),
          ('Hulpverleningszone Brandweer zone Kempen', 'Citymesh', 'verified', 'Not known yet'), ('Hulpverleningszone Zuid-West Limburg', 'Citymesh', 'verified', 'Not known yet'),
          ('Police zone Brussel HOOFDSTAD Elsene (5339)', 'Citymesh, 3 docks', 'verified', 'Deployed'), ('Zone de secours Dinaphi', 'Citymesh, 2 docks', 'verified', 'Not known yet'),
          ('Zone de Secours Hainaut Centre', 'Citymesh', 'verified', 'Deployed')]
    EW = {'verified': 'Verified', 'likely': 'Likely', 'disagree': 'Sources disagree'}
    cm = [[L(a), d, dot(EW[e], e), s, ''] for a, d, e, s in CM]
    cols = ['Account', 'Dock', 'Evidence', 'Dock stage', 'What it means for us']
    inner = table(cols, dji, title='DJI docks', tone='leads', sub='Can become an MQL with a Verified DJI dock, an approachable champion and SCUBA Tier 1 or 2.', minw=760)
    inner += table(cols, mnn, title='Maker not named', tone='accounts', sub='A dock is on record but no page names the maker yet.', minw=760)
    inner += table(cols, cm, title='Competitor docks: Citymesh', tone='accounts', sub='Not leads, because we only qualify DJI docks. Watch them for a contract ending.', minw=760,
                   foot='16 accounts: 2 DJI, 3 maker not named, 11 Citymesh. Each account is counted once.')
    body = be_head('Market')
    body += section('Accounts with a dock', '<span class="mu">Every account in this country with a dock fact, grouped by dock maker. Only a DJI dock can make a Marketing Qualified Lead (MQL); the rest are watched.</span>' + inner)
    body += table(['Competitor', 'Accounts'], [['Citymesh', '11']], title='Competitors', tone='markets', minw=520, right=(1,))
    body += etable(['Reseller', 'What the sources say'], 'No reseller recorded yet.', '', title='Resellers', tone='markets', minw=520)
    body += card('<span class="mu">Police: Not set yet · Fire: Not set yet</span>', title='Messaging', tone='outreach', action='<a class="tb" href="V8_Messaging.dc.html">Messaging matrix</a>')
    board('V8_CountryBEMarket', 'Belgium · Market', 'Markets', [('Markets', 'V8_Markets'), ('Belgium', None)], body, '/countries/[code]/market',
          'Each dock group (DJI, maker not named, Citymesh) becomes its own table card, the DJI group in the Leads colour. Evidence words carry coloured dots. Competitors, Resellers and Messaging each sit in a card.', guess=2500)

def country_be_procurement():
    bands = [['<span class="n">Under €140,000</span>', 'Negotiated procedure without prior publication (art. 42 §1 1° a; royal decree art. 90), every buyer incl. local. Liège: only when the spend "est inférieure à 140.000,00 EUR HTVA"',
              '<span class="lb">"est inférieure à 140.000,00 EUR HTVA" · <a href="#">Passation d\'un marché par procédure négociée sans publication préalable en vue de l\'acquisition de 5 drones … — Liège</a></span>' + sub('Pending review')],
             ['<span class="n">From €140,000</span>', 'EU publication (TED), federal buyers ("geplaatst door de federale aanbestedende overheden")',
              '<span class="lb">"geplaatst door de federale aanbestedende overheden" · <a href="#">ejustice.just.fgov.be</a></span>' + sub('Pending review')]]
    who = fact('Police zones: Need and priority', 'the zonal safety plan (zonaal veiligheidsplan / plan zonal de sécurité), prepared by the zonal safety council (mayors, public prosecutor, korpschef, Federal Police director-coordinator) and approved by the Ministers of Interior and Justice. It is a multi-year plan, not always six years: MIDOW\'s "geldt voor vier jaar"; CARMA\'s current plan is 2026 to 2031.', 'geldt voor vier jaar', 'midow.be')
    who += fact('Police zones: Real example (CARMA, Genk)', 'the 18 Sep 2025 police council agenda notes the college\'s award to DroneLand, €9,506.59, to replace a "DJI M30"; the 21 Mar 2024 agenda notes "de huur van een drone in a box … geraamde kostprijs van € 10.460,90 incl. btw", "Concreet gaat het om een DJI dock". Genk\'s college put the Citymesh Safety-Drone item on the council agenda on 31 Jan 2023.',
                'Concreet gaat het om een DJI dock', 'https://www.politie.be/5909/sites/5909/files/media/file/2024-03/Publicatie_Politieraad%20Carma%20op%20donderdag%2021%20maart%202024%20%20Agenda%20met%20toelichting%20%283226%29__0.pdf')
    who += fact('Police zones: Het Houtsche (13 Jul 2026, after the reform)', 'korpschef and the director of Personnel and Resources up to "10.000 euro exclusief btw"; governor informed', '10.000 euro exclusief btw',
                'https://www.politie.be/5447/sites/5447/files/media/file/2026-08/260713-06%20delegatieoverdracht%20van%20PR%20naar%20PC%20KC%20agpl.pdf')
    who += fact('Police zones: National bodies\' own plans', 'Civil Protection: €30,000 for one drone (2021); "elk jaar in 35.000 euro" for one camera drone and €10,000 maintenance, 2022 to 2025.', 'elk jaar in 35.000 euro', 'dekamer.be')
    who += fact('Police zones: National bodies\' own plans', 'Prisons: SPF Justice tender for "la mise à disposition de la technologie Drone-in-a-Box pour une durée d\'un an avec une possible reconduction d\'un an".',
                'la mise à disposition de la technologie Drone-in-a-Box pour une durée d\'un an avec une possible reconduction d\'un an', 'TED (Tenders Electronic Daily)')
    who += fact('Police zones: National bodies\' own plans', 'Infrabel: "installations fixes de type Drone-in-a-Box sur des sites stratégiques", with a dedicated five-year tender planned.', 'installations fixes de type Drone-in-a-Box sur des sites stratégiques', 'dekamer.be')
    who += fact('Police zones: National bodies\' own plans', 'MDK: roadmap for structural drones and a SAR-drone proof of concept with SkyDrone, "In 2026 volgt de operationele fase".', 'In 2026 volgt de operationele fase', 'agentschapmdk.be')
    body = be_head('Procurement rules')
    body += section('Summary', f'<span class="mu">{AI()}Not written yet</span>')
    body += table(['Amount, excluding VAT', 'Procedure', 'Who decides'], bands, title='Money bands', tone='markets', action='<button class="btn">Add a fact</button>', minw=900, foot='Pending review (2)')
    body += card(who, title='Who decides', tone='markets', flush=True, action='<button class="btn">Add a fact</button>')
    board('V8_CountryBEProcurement', 'Belgium · Procurement rules', 'Markets', [('Markets', 'V8_Markets'), ('Belgium', None)], body, '/countries/[code]/procurement',
          'Money bands becomes a table card with Add a fact in its title row. Who decides sits in a card with one row per fact, each with its quote, source and Accept or Reject.', guess=2600)

def country_be_flight():
    body = be_head('Flight rules')
    body += card(empty('Not found yet', '', '<button class="btn">Research this country</button>'), title='Flight rules', tone='markets', action='<button class="btn">Add a fact</button>',
                 sub='What a police or fire service needs before it can fly a drone, and what more a dock needs. Each row says what it means for us.')
    board('V8_CountryBEFlight', 'Belgium · Flight rules', 'Markets', [('Markets', 'V8_Markets'), ('Belgium', None)], body, '/countries/[code]/flight-rules',
          'Flight rules sits in a card with the Markets colour and Add a fact in its title row. No flight rule is recorded for Belgium yet, so the empty state keeps its wording.', guess=1000)

def country_be_sources():
    S_ = [('Research BE · Committee people: talks, interviews, articles on docks and DFR', 'News', 'Every 90 days', 310, 104),
          ('Research BE · Frameworks and central purchasing (drones)', 'News', 'Every 90 days', 307, 27),
          ('Research BE · Google News per agency, fixed language (worker D)', 'News', 'Every 90 days', 190, 100),
          ('Research BE · News: Google News + web, NL/FR/DE', 'News', 'Every 90 days', 166, 113),
          ('Research BE · Lokaal Beslist (Flemish local decisions)', 'News', 'Every 90 days', 160, 27),
          ('EU tenders (TED): BE', 'Register', 'Daily', 144, 19),
          ('Research BE · Dock aliases × buying-process records', 'News', 'Every 90 days', 138, 44),
          ('Research BE · Council and college records on official hosts', 'News', 'Every 90 days', 131, 40),
          ('Research BE · Police and fire zones: own sites, plans, councils', 'News', 'Every 90 days', 121, 86),
          ('Research BE · Dock sites: roof and placement agreements', 'News', 'Every 90 days', 120, 7)]
    rows = [[n, l, s, f'{p}', f'{f}', dot('On', 'ok')] for n, l, s, p, f in S_]
    P = [('De Belgische Kamer van volksvertegenwoordigers', 'dekamer.be · 2 facts'), ('De Belgische Kamer van volksvertegenwoordigers', 'dekamer.be · 2 facts'),
         ('La Chambre des représentants de Belgique', 'dekamer.be · 2 facts'), ('bestek drone open procedure', 'financien.belgium.be · 1 fact'),
         ('Blankenberge: 14 Strand-en reddingsdienst : aankoop van een drone bij hoogdringendheid. Akteneming.', 'Lokaal Beslist (Vlaamse overheid) · 1 fact'),
         ('Drones: extra ogen boven de Noordzee', 'agentschapmdk.be · 1 fact'), ('https://ardooie.be/systems/file_download.ashx?pg=6181&amp;ver=1', 'ardooie.be · 1 fact'),
         ('https://ted.europa.eu/nl/notice/426265-2026/xml', 'ted.europa.eu · 1 fact'),
         ('https://www.politie.be/5447/sites/5447/files/media/file/2026-08/260713-06%20delegatieoverdracht%20van%20PR%20naar%20PC%20KC%20agpl.pdf', 'www.politie.be · 1 fact'),
         ('Justel databank', 'ejustice.just.fgov.be · 1 fact'), ('Justel databank', 'www.ejustice.just.fgov.be · 1 fact'),
         ('Les provinces renforceront leur soutien aux zones de secours dès 2026', 'GW-François DESQUESNES · 1 fact'),
         ('Lokale politie 2.0: nieuwe spelregels voor bestuur, toezicht en fusies van politiezones - GD&amp;A Advocaten', 'GD&amp;A Advocaten · 1 fact'),
         ('Marché public pour la location de drones (réseau DIAB) destinés aux opérations des services de police', 'TED (Tenders Electronic Daily) · 1 fact')]
    prow = ''.join(f'<div style="display: flex; flex-direction: column; gap: 2px; padding: 12px 24px; border-top: 1px solid {LINE}; overflow-wrap: anywhere"><a href="#">{t}</a><span class="lb">{m}</span></div>' for t, m in P)
    body = be_head('Sources')
    body += table(['Source', 'Lane', 'Schedule', 'Pages read', 'With facts', 'Status'], rows, title='Research sources for Belgium', tone='settings',
                  action='<button class="btn">Add source</button>', minw=900, right=(3, 4), foot='333 sources, sorted by pages read · 1–10 of 333')
    body += card(prow, title='Pages', flush=True, sub="Saved pages behind this country's facts and frameworks.")
    board('V8_CountryBESources', 'Belgium · Sources', 'Markets', [('Markets', 'V8_Markets'), ('Belgium', None)], body, '/countries/[code]/sources',
          'Research sources becomes a table card with Add source in its title row; On shows a green dot and counts are right-aligned. The saved pages list sits in its own card.', guess=2300)

# =====================================================================
# OUTREACH
# =====================================================================
OTABS = lambda on: tabs([('Campaigns', 'V8_Campaigns'), ('Playbooks', 'V8_Playbooks'), ('Resources', 'V8_Resources')], on)
OSUM = 'A playbook is a reusable email sequence; a campaign sends one playbook to a list of contacts on a schedule.'

def campaigns():
    body = page_header('Outreach', OSUM, '<a class="pri" href="V8_CampaignNew.dc.html">New campaign</a>') + OTABS('Campaigns')
    body += card(f'<div style="display: flex; align-items: center; gap: 16px; flex-wrap: wrap"><span>lemlist not connected. Sending to EU contacts stays blocked until GDPR legal sign-off is recorded.</span><button class="btn" disabled style="color: {FAINT}; box-shadow: none">Connect lemlist</button><button class="tb">Record GDPR sign-off</button></div>')
    body += etable(['Campaign', 'Audience', 'Playbook', 'Status'], 'No campaigns yet.', 'A campaign sends one playbook to a saved view of accounts. Sending stays off until lemlist is connected.',
                   '<a class="btn" href="V8_CampaignNew.dc.html">New campaign</a>', title='Campaigns', tone='outreach', minw=760, foot='0 campaigns · 0 people in campaigns',
                   howto='Audience is a saved view on Accounts, so it stays current. Playbook is the email sequence the campaign sends.')
    board('V8_Campaigns', 'Campaigns', 'Outreach', [('Outreach', None)], body, '/outreach/campaigns',
          'The campaigns table moves into a card with the Outreach colour, its empty state inside the card. No campaign exists yet and none can be built from real records, so the empty state keeps its wording. The lemlist notice sits in a plain card.', sub_active='Campaigns', guess=1000)

def campaign_new():
    body = page_header('New campaign', 'Step 1 of 4: pick who receives it. Audiences are saved views on Accounts, so they stay current.', '')
    body += stepper(1, ['Audience', 'Playbook', 'Schedule', 'Review and launch'])
    left = card(empty('No saved views yet.', 'Filter the Accounts list, then use Saved views › Save view. Each saved view can be picked here as an audience.', '<a class="btn" href="#">Open Accounts</a>'), title='Audience', tone='accounts')
    right = card(kv([('Audience', 'Not picked yet'), ('Accounts', '—'), ('Contacts', '—'), ('Playbook', 'Not picked yet')], 90), title='Campaign summary', tone='outreach')
    body += two(left, right)
    board('V8_CampaignNew', 'New campaign', 'Outreach', [('Outreach', 'V8_Campaigns'), ('New campaign', None)], body, '/outreach/campaigns/new',
          'The Audience step and the Campaign summary each sit in a card: Audience in the Accounts colour, the summary in the Outreach colour. There is no saved view yet, so the empty state keeps its wording.', sub_active='Campaigns', guess=900)

def playbooks():
    body = page_header('Outreach', OSUM, '<a class="pri" href="V8_PlaybookNew.dc.html">New playbook</a>') + OTABS('Playbooks')
    body += etable(['Playbook', 'Emails', 'Fits', 'Used by', 'Version'], 'No playbooks yet.', 'Marketing writes each playbook: the emails, the waits between them and the talking points for calls.',
                   '<a class="btn" href="V8_PlaybookNew.dc.html">New playbook</a>', title='Playbooks', tone='outreach', minw=760,
                   howto='Fits is the saved view the playbook is written for. Used by counts the campaigns that send it. Every save is a new version.')
    board('V8_Playbooks', 'Playbooks', 'Outreach', [('Outreach', None)], body, '/outreach/playbooks',
          'The playbooks table moves into a card with the Outreach colour, with the heading as its title. No playbook exists yet, so the empty state keeps its wording.', sub_active='Playbooks', guess=900)

def playbook_new():
    lab = lambda l, ctl: f'<label style="display: flex; flex-direction: column; gap: 4px; min-width: 0"><span class="lb">{l}</span>{ctl}</label>'
    fields = f'<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px">{lab("Playbook", "<input class=\"sel\">")}{lab("Fits", "<select class=\"sel\"><option>No saved view</option></select>")}{lab("Status", "<select class=\"sel\"><option>Draft</option></select>")}</div>'
    steps = f'''<div style="display: flex; flex-direction: column; gap: 8px"><span class="lb">1 email · 0 days</span>
<div style="border: 1.5px solid {INK}; border-radius: 10px; padding: 10px 12px; display: flex; flex-direction: column; gap: 2px"><span class="lb" style="color: {INK}">Step 1 · Email · Day 1</span><span class="lb">No subject yet</span></div>
<button class="tb" style="align-self: flex-start">+ Add step</button></div>'''
    editor = f'''<div style="display: flex; flex-direction: column; gap: 12px; min-width: 0">
<div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap"><button class="btn">Insert variable ▾</button><span class="lb">Variables are filled per contact</span></div>
{lab("Subject", "<input class=\"sel\">")}
{lab("Body", f"<textarea class=\"sel\" style=\"height: 200px; padding: 10px\"></textarea>")}
<div style="display: flex; flex-direction: column; gap: 2px"><span class="lb">Attachments</span><span class="lb">No resources yet. <a href="V8_Resources.dc.html">Upload one on Resources.</a></span></div>
<button class="tb" style="color: {MUT}; align-self: flex-start">Remove</button>
<details><summary>Talking points for calls</summary></details></div>'''
    seq = f'<div style="display: grid; grid-template-columns: 240px minmax(0, 1fr); gap: 24px; align-items: start">{steps}{editor}</div>'
    left = fields + card(seq, title='Sequence', tone='outreach')
    right = card(lab('Preview for', '<select class="sel" style="width: 100%"><option>Aad Van Den Burg, Rijkswaterstaat (Directie …)</option></select>'), title='Preview', tone='contacts')
    body = page_header('New playbook', 'New playbook, written by marketing, every save is a new version', '<button class="pri" disabled style="opacity: 0.45">Save version</button>') + OTABS('Playbooks')
    body += two(left, right)
    board('V8_PlaybookNew', 'New playbook', 'Outreach', [('Outreach', 'V8_Playbooks'), ('New playbook', None)], body, '/outreach/playbooks/new',
          'The sequence and its email editor sit in one card with the Outreach colour; the preview sits in a card on the right. Fields, buttons and words stay as they are.', sub_active='Playbooks', guess=1100)

def resources():
    body = page_header('Outreach', 'Resources: one-pagers, reports and case studies that playbooks attach or link.', '<button class="pri">Upload resource</button>') + OTABS('Resources')
    body += etable(['Resource', 'Kind', 'Version', 'Used by', 'Campaigns get'], 'No resources yet.', 'Upload a report or a battlecard; playbooks can then attach it.',
                   title='Resources', tone='outreach', minw=760, howto='Kind is one-pager, report, battlecard or case study. Used by counts the playbooks that attach it. Campaigns get the version that was live when they launched.')
    body += card(empty('None yet', 'A case study needs a customer who agreed to be named. Add one when a reference is confirmed.'), title='Case studies', tone='outreach')
    board('V8_Resources', 'Resources', 'Outreach', [('Outreach', None)], body, '/outreach/resources',
          'The resources table moves into a card with the Outreach colour. Case studies sits in its own card. Nothing is uploaded yet, so both empty states keep their wording.', sub_active='Resources', guess=1000)

# =====================================================================
contacts_list(); contact_pages()
events_list(); edition_pages(); communities(); series()
markets(); messaging(); reports(); country_be(); country_be_market(); country_be_procurement(); country_be_flight(); country_be_sources()
campaigns(); campaign_new(); playbooks(); playbook_new(); resources()

# manifest in the screen order the brief gives
ORDER = ['V8_Contacts', 'V8_Contact', 'V8_ContactActivity', 'V8_ContactHistory', 'V8_Person',
         'V8_Events', 'V8_Edition', 'V8_EditionAttendees', 'V8_EditionExhibitors', 'V8_EditionProgramme', 'V8_EditionMeetings', 'V8_EditionOutcome', 'V8_Communities', 'V8_Series',
         'V8_Markets', 'V8_Messaging', 'V8_MarketsReports', 'V8_CountryBE', 'V8_CountryBEMarket', 'V8_CountryBEProcurement', 'V8_CountryBEFlight', 'V8_CountryBESources',
         'V8_Campaigns', 'V8_CampaignNew', 'V8_Playbooks', 'V8_PlaybookNew', 'V8_Resources']
by = {m['file'][:-8]: m for m in MANIFEST}
json.dump([by[n] for n in ORDER], open(os.path.join(HERE, 'manifest_b.json'), 'w'), indent=1, ensure_ascii=False)
print(len(MANIFEST), 'boards')
