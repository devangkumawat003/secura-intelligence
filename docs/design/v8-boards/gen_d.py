# V8 boards, group d: the pages that are not in the sidebar (Settings › Other pages).
# Run: python3 gen_d.py  -> writes V8_*.dc.html into ../canvas8/project/ and manifest_d.json.
# Skipped on purpose: /sources (redirects to /research) and /resolve (redirects to /todo#match).
import sys, os, json
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from kit8 import *

OUT = os.path.join(HERE, '..', 'canvas8', 'project')
os.makedirs(OUT, exist_ok=True)
HD = os.path.join(HERE, 'heights_d.json')  # this group's own measured heights (heights.json is shared)
HEIGHTS = json.load(open(HD)) if os.path.exists(HD) else {}
MANIFEST = []

def H(name, default=1400):
    h = HEIGHTS.get(name + '.dc.html')
    return int(-(-h // 10) * 10) if h else default

def out(name, screen_name, route, crumbs, body, plan, guess=1400):
    h = H(name, guess)
    write(os.path.join(OUT, name + '.dc.html'), screen(screen_name, None, crumbs, body, h))
    MANIFEST.append({'file': name + '.dc.html', 'title': 'Other pages · ' + screen_name, 'route': route, 'h': h, 'plan': plan})

# ---------- small blocks of this group (kit style: inline styles, kit tokens only) ----------
def hdr(eyebrow, title, summary, actions='', count=None):
    """Page header with the small line above the title, as on today's hidden pages."""
    c = f' <span style="color: {MUT}; font-weight: 500">{count}</span>' if count is not None else ''
    eb = f'<span class="lb">{eyebrow}</span>' if eyebrow else ''
    return (f'<header style="display: flex; justify-content: space-between; align-items: flex-end; gap: 24px; flex-wrap: wrap"><div style="display: flex; flex-direction: column; gap: 6px; max-width: 820px">'
            f'{eb}<h1>{title}{c}</h1><p style="margin: 0" class="mu">{summary}</p></div><div style="display: flex; gap: 12px; align-items: center; flex-wrap: wrap">{actions}</div></header>')

def crumb_line(items):
    """In-page breadcrumb as today: 'Back to Imports › Import research'."""
    return '<div style="font-size: 15px">' + ' <span class="mu">›</span> '.join(f'<a href="{f}.dc.html" class="mu" style="text-decoration: none">{n}</a>' if f else f'<span style="font-weight: 500">{n}</span>' for n, f in items) + '</div>'

def tb(text, f='#'): return f'<a class="tb" href="{f + ".dc.html" if f != "#" else "#"}">{text}</a>'
def btn(text): return f'<button class="btn">{text}</button>'
def btns(*b): return '<div style="display: flex; gap: 8px; flex-wrap: nowrap; justify-content: flex-end">' + ''.join(b) + '</div>'
def mu(t): return f'<span class="mu">{t}</span>'
def form(lab, ctl, note=''): return f'<label style="display: flex; flex-direction: column; gap: 4px; min-width: 0"><span class="lb">{lab}</span>{ctl}{sub(note) if note else ""}</label>'
def inp(ph='', w='100%', val=''): return f'<input class="sel" placeholder="{E(ph)}" value="{E(val)}" style="width: {w}">'
def sel(opts, w=''): return '<select class="sel"' + (f' style="width: {w}"' if w else '') + '>' + ''.join(f'<option>{o}</option>' for o in opts) + '</select>'
def empty(title, text): return f'<div style="display: flex; flex-direction: column; gap: 4px; padding: 16px 24px"><b>{title}</b><span class="mu">{text}</span></div>'
def check(label, on=False): return f'<label style="display: inline-flex; align-items: center; gap: 8px; min-height: 44px"><input type="checkbox"{" checked" if on else ""} style="width: 16px; height: 16px; accent-color: {BRAND}">{label}</label>'
def lines(items): return '<div style="display: flex; flex-direction: column; gap: 4px">' + ''.join(f'<div style="font-size: 13px; line-height: 18px">{i}</div>' for i in items) + '</div>'
def search_bar(label, ph, extra=''):
    return f'<div style="display: flex; gap: 12px; flex-wrap: wrap; align-items: flex-end">{form(label, inp(ph, "320px"))}<button class="btn">Search</button>{extra}</div>'

# =====================================================================
def fact():
    top = (f'<header style="display: flex; flex-direction: column; gap: 10px">{L("Forestry and Land Scotland", "#", False)}<span class="lb">Fact</span>'
           '<h1>Forestry and Land Scotland is buying drones (tender or budget).</h1>'
           f'<div style="display: flex; gap: 16px; align-items: center; flex-wrap: wrap">{dot("Verified", "verified")}<span>Buying</span></div>'
           '<b>Seen on a page saved 11 Nov 2026</b><div><button class="btn">Edit</button></div>'
           '<div><span class="lb">What would make this proven</span><p class="mu" style="margin: 2px 0 0">Proven by the agency\'s own source.</p></div></header>')
    quote = ('<div style="max-width: 420px">…f contract Contract No: 519 <b>“A contract/lot is awarded: Yes”</b> ### V.2 Award of contract #…</div>')
    srcc = lines(['<b>Agency\'s own source</b>', L('View Notice - Public Contracts Scotland', '#', False), f'{AI()}Found by AI', 'Added by Devang Kumawat on 11 Nov 2026',
                  f'{tb("Open the live page")} <span style="margin-left: 12px">{tb("Remove")}</span>'])
    agrees = table(['Quote', 'Source'], [[quote, srcc]], title='Agrees', tone='accounts', sub='1', minw=560)
    disagrees = table(['Quote', 'Source'], [[mu('No source disagrees.'), '']], title='Disagrees', tone='accounts', sub='0', minw=360)
    proof = section('Proof', '<p class="mu" style="margin: 0">Quotes from saved pages. Copies and translations count once with their original.</p>' + agrees + disagrees + f'<div>{tb("Find more proof in saved pages", "V8_SavedPages")}</div>')
    fu = card('<p class="mu" style="margin: 0">A person checks this fact against its sources. Assign the check, say what to look for and set a due date.</p>'
              + f'<div style="display: flex; justify-content: space-between; align-items: center; gap: 12px"><span class="lb">Status</span>{tag("Not checked yet")}</div>'
              + form('Assigned to', sel(['Devang Kumawat (you)']))
              + form('Task', inp("Find the agency's own press release"))
              + form('Due date', '<input type="date" class="sel" style="width: 100%">')
              + '<button class="pri" style="justify-content: center">Mark checked</button>' + f'<div>{tb("Not relevant")}</div>', title='Task', tone='review')
    more = section('More', '<details><summary>Set by hand: approvers only. Override what the sources say.</summary></details><details><summary>Technical details: for admins, rule version, origins, keys.</summary></details>')
    body = top + two(proof, fu) + more
    out('V8_Fact', 'Fact', '/claims/[id]', [('Saved pages', 'V8_SavedPages'), ('Fact', None)], body,
        'Verified shows a green dot next to the fact. Agrees and Disagrees each become a table in a card with Quote and Source columns. The Follow-up box becomes a Task card in standard CRM words (Status, Assigned to, Task, Due date) with one line saying what it is for; Mark checked stays the one amber button.')

# =====================================================================
PAGES = [
    ('6e édition du Challenge DroneCode &amp; Co : les inscriptions sont ouvertes ! - Réseau Canopé', 'reseau-canope.fr/academie-de-nantes/atelier-canope-85-la-roche-sur-yon/actual…'),
    ('IZMIRLI SÜRÜCÜLER "DRONE"DAN KAÇAMADI', 'radyotrafik.com'),
    ('SYDEV clip vidéo réalisé par Ideclik drone La Roche sur Yon Vendee', 'Vimeo'),
    ('İstanbul Emniyet Müdürlüğü - Trafik Denetleme Şube Müdürlüğü-Basın Duyurusu', 'istanbul.pol.tr'),
    ("İstanbul İl Emniyet Müdürlüğü'nde Yeni Dron Filosu: Gece Görüşü, Termal Kamerası ve Nesne Takip Özelliği Var!", 'Onedio'),
    ("T.C. İçişleri Bakanlığı - Beşiktaş Meydanı'nda Polis Dron Destekli 'Yaya Geçidi' Denetimi Yaptı", 'icisleri.gov.tr'),
    ('Skidanje drona sa stabla i intervencija na divljem deponiju', 'jvp-pozega.hr'),
    ('Klinik für Anästhesie, Intensiv-, Notfall- und Schmerzmedizin', 'unimedizin-greifswald.de'),
    ("Offres d'emploi pilote de drone à Avignon, Vaucluse | Postulez maintenant | Talent.com", 'Talent.com'),
    ('Požeška hitna pacijenta uputila vatrogascima: Evo što su učinili - SiB.hr', 'sib.net.hr/vijesti/regija/1262280/pozeska-hitna-pacijenta-uputila-vatrogascim…'),
    ('Atommüll-Zwischenlager in Lubmin: Betreiber begrüßt Pläne für Drohnenüberwachung', 'ndr.de'),
    ('Vidéos et photos aériennes par drone du département du Vaucluse', 'DRONE EFFECT'),
    ("Sürücüler Dikkat! Isparta'da Drone ile Trafik Denetimi Yapılacak", 'Isparta Haber - Demokrat Gazetesi'),
    ('Dafür setzt der Vogtlandkreis eine Drohne ein - Spitzenstadt.de', 'Spitzenstadt.de'),
    ('ΔΗΜΟΣ ΑΚΤΙΟΥ – ΒΟΝΙΤΣΑΣ - City Connect News', 'cityconnectnews.gr/tag/dimos-aktioy-vonitsas/'),
    ("Offres d'emploi pilote de drone à Claye-Souilly, Seine-et-Marne | Postulez maintenant | Talent.com", 'Talent.com'),
    ('Drohnenaufstieg durch die Luftfahrtbehörde genehmigen lassen', 'Vogtlandkreis'),
    ('Emniyetten Drone ile Sıkı Trafik Kontrolü', 'Ajans32.com'),
    ('Veřejné zakázky | Národní elektronický nástroj', 'nen.nipez.cz/verejne-zakazky/p:vz:stavZP=neukoncena&amp;page=317-332'),
    ('Ou faire voler son drone ? Fiche spot : Fontainebleau (SEINE ET MARNE) fr', 'drone-spot.tech'),
]

def saved_pages():
    rows = [[L(t, 'V8_SavedPage', False) + sub(f'{s}, added 12 Nov 2026'), 'Trusted press', 'Not read yet'] for t, s in PAGES]
    tbl = table(['Page', 'Trust level', 'Status'], rows, title='Saved pages', tone='review', sub='19,160, newest first', minw=900, foot='1–20 of 19,160, newest first')
    body = hdr('Library', 'Saved pages', 'Every page you have saved, newest first. Add new pages from To do.') + search_bar('Find a page', 'Title, address or publisher') + tbl
    out('V8_SavedPages', 'Saved pages', '/pages', [('Saved pages', None)], body,
        'The list of saved pages becomes one table in a card with Page, Trust level and Status columns. The count and "newest first" move into the card footer. Search stays above the card.')

def saved_page():
    head = (f'<header style="display: flex; flex-direction: column; gap: 10px">{L("Review queue", "#", False)}<span class="lb">Saved page {help_("A copy of the page as it was saved. It never changes.")}</span>'
            '<h1>Droner i politiet - Politiet.no</h1><span class="lb">Politiet, no publish date on the page, saved 1 Nov 2026</span>'
            f'<div style="display: flex; gap: 12px; align-items: center; flex-wrap: wrap"><span>Trusted press {help_("Established news or trade press with a named author; a DJI partner case study.")}</span>{tb("Open the original")}{btn("Read with AI")}{btn("Translate to English")}{btn("Block")}</div>'
            '<span class="lb">Established news or trade press with a named author; a DJI partner case study.</span></header>')
    changed = card('<p style="margin: 0">A newer version of this page was saved. Highlight names and facts on the newest one.</p><div><button class="btn">Open the newer version</button></div>', title='This page has changed since', tone='review')
    text = card('<p class="mu" style="margin: 0">Select the agency, a person, an event or a sentence with a fact, then say what it is.</p>'
                + ''.join(f'<p style="margin: 0">{t}</p>' for t in ['Hopp til hovedinnhold', 'Nødnummer 112', 'Kontakt politiet', 'Droner i politiet - Politiet.no']), title='The page', tone='review')
    names = card('<p class="mu" style="margin: 0">The agency, people and events you highlighted.</p>' + '<div><b>No names yet</b><p class="mu" style="margin: 4px 0 0">Select the agency, a person or an event in the text and say what it is. The page counts as read once something is highlighted.</p></div>', title='Names on this page (0)', tone='contacts')
    ai = card('<p class="mu" style="margin: 0">What the AI read on this page, as the page\'s own words. A tint in the text marks each one; a person approves or rejects them in Review.</p><span class="mu">The AI has not read this page yet.</span>', title='AI suggestions (0)', tone='ask')
    en = card('<p class="mu" style="margin: 0">A machine translation of the saved text, to read the page. Proof is always the original words.</p><span class="mu">This page is not in English. Translate it once to read it here.</span><div><button class="btn">Translate to English</button></div>', title='In English', tone='markets')
    facts = card('<p class="mu" style="margin: 0">Underlined in the text: a solid line where this page agrees, a wavy red line where it disagrees.</p><div><b>No facts yet</b><p class="mu" style="margin: 4px 0 0">Select a sentence in the text and choose “A fact”.</p></div>', title='Facts from this page (0)', tone='accounts')
    copy = card('<details><summary>Show</summary></details>', title='Is this page a copy or translation of another? (optional)')
    body = head + changed + two(text, names + ai + en + facts + copy)
    out('V8_SavedPage', 'Saved page', '/pages/[id]', [('Saved pages', 'V8_SavedPages'), ('Droner i politiet - Politiet.no', None)], body,
        'The page text sits in a card titled The page. Names, AI suggestions, In English and Facts from this page become cards on the right, each in its own colour. The "changed since" notice becomes a card.')

def add_page():
    seg = views(['Web address', 'Pasted text', 'File', 'Team note'])
    left = card(seg + form('Web address', inp('https://')) + form('Who published this?', sel(['']), 'The agency itself: Its own website, press release or official document. News or trade press: A newspaper, trade magazine or a DJI partner case study. Blog, vendor or forum: Anything less reliable. Useful as a lead, never proof on its own.'),
                title='Add page', tone='review')
    nxt = card('<ol><li>The app fetches the page and saves it exactly as read.</li><li>The page reader suggests facts with their quotes, or you read it yourself.</li><li>Each fact waits in the Review queue until a person accepts it.</li></ol>', title='What happens next', tone='review')
    ways = card(''.join(f'<p style="margin: 0; padding: 8px 0; border-top: 1px solid {LINE}"><b>{a}</b>: {b}</p>' for a, b in [
        ('Pasted text', 'from an event app, PDF or email, with where it came from.'), ('File', 'PDF, Word document or plain text, up to 15 MB.'),
        ('Team note', 'what a colleague saw or heard, signed by them. Always weak evidence.')]), title='Other ways to add', tone='review')
    reg = card(f'<span class="lb">Add a source instead.</span><div>{tb("Add source")}</div>', title='Something to check regularly?', tone='settings')
    body = page_header('Add page', 'Add one article, document or note by hand. It goes through the same review as everything else.', f'<button class="pri">Save page</button>{tb("Cancel")}') + two(left + nxt, ways + reg)
    out('V8_AddPage', 'Add page', '/add-page', [('Add page', None)], body,
        'The form sits in a card, What happens next in a second card. Other ways to add and Something to check regularly? become cards on the right. Save page stays the one amber button.')

# =====================================================================
def pr(n, title, date, one=False):
    s = 'suggestion' if n == 1 else 'suggestions'
    return f'{n} AI {s} on this source: {L(title, "V8_SavedPage", False)}, {date}'

INBOX = [
    ('Bodzanowice Volunteer Fire Brigade', 'High', 'Tier 2', '1 criterion missing', [pr(1, 'Nowe samochody dla jednostek OSP w gminie Olesno', '10 Nov 2026'), pr(2, 'Projekt - Urząd miejski Gorzowa Śląskiego', '10 Nov 2026'), pr(2, 'Nowoczesny sprzęt wzmacnia potencjał jednostek OSP w Gminie Olesno', '10 Nov 2026')], 'Review suggestions'),
    ('British Transport Police', 'High', 'Tier 1', '1 criterion missing', [pr(2, 'Drones deployed over Glasgow Central in bid to curb rail chaos', '12 Nov 2026'), pr(3, 'British Transport Police plan for city drone team - The Edinburgh Reporter', '11 Nov 2026'), pr(1, 'https://questions-statements-api.parliament.uk/api/writtenquestions/questions/1911739', '11 Nov 2026')], 'Review suggestions'),
    ('Calabria Region', 'High', 'Tier 2', '1 criterion missing', [pr(7, 'Droni contro gli incendi in Calabria: beccati 34 piromani - Dronemaster', '12 Nov 2026'), pr(5, 'Calabria: Droni protagonisti del piano antincendio Regionale 2025 - DronEzine', '12 Nov 2026')], 'Review suggestions'),
    ('Cambridgeshire Constabulary', 'High', 'Tier 2', '1 criterion missing', [pr(2, 'DJI M4TD drones - Find a Tender', '6 Nov 2026'), 'Fact: ' + L('Cambridgeshire Constabulary has DJI M4TD docks.', 'V8_Fact', False) + ' ' + dot('Verified', 'verified') + ', 5 Nov 2026', 'Fact: ' + L('Cambridgeshire Constabulary is buying drones (tender or budget).', 'V8_Fact', False) + ' ' + dot('Verified', 'verified') + ', 5 Nov 2026'], 'Review suggestions'),
    ('Midt-Norge 110 Emergency Centre', 'High', 'Tier 2', '1 criterion missing', [pr(1, 'DRONEKONFERENCE (PDF)', '5 Nov 2026'), pr(2, 'DRONEKONFERENCE (PDF)', '5 Nov 2026')], 'Review suggestions'),
    ('Norwegian Police Service', 'High', 'Tier 2', '1 criterion missing', [pr(2, '– Svart røyk, høye flammer og eksplosjoner', '11 Nov 2026'), pr(1, 'Drone, Schengen-grense | Drone skal vokte grensa i flyforbudssone mot Russland', '11 Nov 2026'), pr(2, 'eInnsyn: Politidirektoratet - Politiet - bruk av droner', '11 Nov 2026')], 'Review suggestions'),
    ('Police zone CARMA (5909)', 'High', 'Tier 2', '1 criterion missing', ['Research run: Research run, 4 Nov 2026', pr(6, 'Genk - Politie CARMA schittert als gastspreker op drone conferentie in San Diego', '4 Nov 2026'), pr(3, 'PSCR 2024 - UAS Portfolio Workshop (PDF)', '3 Nov 2026')], 'Review suggestions'),
    ('Police zone Westkust (5461)', 'High', 'Tier 2', '1 criterion missing', ['Research run: Research run, 4 Nov 2026', pr(2, "Politie vreest meer bootjes met transmigranten 'door het goede weer'", '4 Nov 2026'), pr(3, 'Belgian Police Cuts Response Times with Autonomous Drones | FlytBase', '4 Nov 2026')], 'Bid/No-Bid decision'),
    ('1st State Fire and Rescue Unit, SES Main Directorate in Zhytomyr Oblast', 'Medium', 'Tier 3', '3 criteria missing', [pr(7, 'Квадрокоптери (код згідно з ДК 021-2015 34710000-7 Вертольоти, літаки, космічні та інші літальні апарати з двигуном) | Закупівля | Prozorro', '6 Nov 2026'), 'Fact: ' + L('1st State Fire and Rescue Unit, SES Main Directorate in Zhytomyr Oblast is buying drones (tender or budget).', 'V8_Fact', False) + ' ' + dot('Verified', 'verified') + ', 6 Nov 2026'], 'Review suggestions'),
    ('Aalborg Airport', 'Medium', '—', '3 criteria missing', [pr(1, 'Danish airports affected by drone sightings', '5 Nov 2026'), pr(2, 'Drones disrupt flights at second Danish airport in a week | Reuters', '5 Nov 2026'), pr(2, 'Danish officials believe drone flyovers at 4 airports meant to sow fear', '5 Nov 2026')], 'Review suggestions'),
    ('Aargau Cantonal Police', 'Medium', 'Tier 2', '2 criteria missing', [pr(1, 'Drohnenflüge der Polizei nehmen rasant zu – das steckt dahinter - News - SRF (text of the organiser\'s page)', '6 Nov 2026'), pr(1, 'Drohnenflüge der Polizei nehmen rasant zu – das steckt dahinter', '6 Nov 2026')], 'Bid/No-Bid decision'),
    ('Aberdeen City Council', 'Medium', '—', '3 criteria missing', [pr(1, 'Code of Practice for filming on land owned by Aberdeen City Council', '12 Nov 2026')], 'Review suggestions'),
    ('Aberdeen International Airport', 'Medium', '—', '3 criteria missing', [pr(2, 'Aberdeen Airport joins NATS &amp; Altitude Angel Drone Approval Service | UK Aviation News', '12 Nov 2026'), pr(1, 'Drone pilots can now digitally request access to Southampton Airport FRZ - Unmanned airspace', '12 Nov 2026')], 'Review suggestions'),
    ('Abruzzo Region', 'Medium', '—', '3 criteria missing', [pr(2, 'Droni: Abruzzo riformula ordinanza che vietava volo su spiagge', '12 Nov 2026')], 'Review suggestions'),
    ('ADAC Air Rescue', 'Medium', '—', '3 criteria missing', [pr(8, 'MediCargo: ADAC Luftrettung entwickelt Drohnenlogistik - ADAC Luftrettung', '11 Nov 2026'), pr(4, 'MediCargo: ADAC Luftrettung entwickelt Drohnenlogistik', '11 Nov 2026')], 'Review suggestions'),
    ('Aena', 'Medium', '—', '3 criteria missing', [pr(1, 'Siete aeropuertos de Aena usarán drones para realizar inspecciones de seguridad', '11 Nov 2026'), pr(2, 'Aena usa drones, 5G e inteligencia artificial para detectar la presencia de objetos en pista en el Aeropuerto de San Sebastián', '11 Nov 2026')], 'Review suggestions'),
    ('Agency for Maritime Services and Coast (MDK)', 'Medium', 'Tier 3', '3 criteria missing', [pr(1, 'Belgian Navy deploys drone to monitor North Sea', '4 Nov 2026'), pr(3, 'TRT Nederlands - Belgische marine zet drone in voor bewakingsmissies boven de Noordzee', '4 Nov 2026')], 'Review suggestions'),
]

def inbox():
    rows = []
    for a, p, t, q, items, act in INBOX:
        rows.append([L(a, '#') + sub('Qualification: ' + q), prio('High') if p == 'High' else 'Medium', f'<span style="white-space: nowrap">{t}</span>', lines(items), btns(btn(act))])
    tbl = table(['Account', 'Priority', 'Tier', 'Pending review', '<span style="display: block; text-align: right">Next best action</span>'], rows, title='Priority accounts', tone='accounts',
                sub='1,191 accounts with suggestions pending review', minw=1080, foot='1–17 of 1,191, by tier, qualification and how recent the buying signals are',
                howto='Accounts ranked by tier, how close they are to a lead, and how recent their buying signals are. Each row suggests one next step; nothing runs until you click it.')
    body = hdr('Today', 'Inbox', '1191 accounts with suggestions pending review, 2989 names in match review, 142 processing errors', '<button class="pri">Ask the researcher</button><button class="btn">Add source</button>') + tbl
    out('V8_Inbox', 'Inbox', '/inbox', [('Inbox', None)], body,
        'Priority accounts becomes one table in a card: Account, Priority, Tier, Pending review and Next best action. The explanation moves into "How to read this table". Verified facts show a green dot; High priority keeps its amber mark.', 3000)

# =====================================================================
def todo():
    radios = ''.join(f'<label style="display: inline-flex; align-items: center; gap: 8px; min-height: 44px; margin-right: 16px"><input type="radio" name="k"{" checked" if i == 0 else ""} style="accent-color: {BRAND}">{t}</label>' for i, t in enumerate(['A web page', 'Pasted text', 'A file', "Our team's note"]))
    pubs = ''.join(f'<label style="flex: 1 1 0; min-width: 200px; display: flex; gap: 10px; align-items: flex-start; padding: 12px 16px; border: 1px solid {LINE}; border-radius: 10px"><input type="radio" name="p" style="margin-top: 4px; accent-color: {BRAND}"><span><b>{a}</b>{sub(b)}</span></label>' for a, b in [
        ('The agency itself', 'Its own website, press release or official document.'), ('News or trade press', 'A newspaper, trade magazine or a DJI partner case study.'), ('Blog, vendor or forum', 'Anything less reliable. Useful as a lead, never proof on its own.')])
    add = card(f'<span class="lb">What are you adding?</span><div>{radios}</div><span class="lb">A web page or plain-text page. We keep a copy of its text so it never changes.</span>'
               + form('Page address (required)', inp('https://...')) + f'<b>Who published this?</b><div style="display: flex; gap: 12px; flex-wrap: wrap">{pubs}</div><div><button class="pri">Save page</button></div>', title='Add a page', tone='review')
    ch = [('Norwegian Police Service', 'Norway', 217, 15), ('Netherlands Police', 'Netherlands', 69, 18), ('Tatra Volunteer Mountain Rescue', 'Poland', 67, 19), ('Swedish Police Authority', 'Sweden', 82, 12), ("National Police Chiefs' Council", 'United Kingdom', 76, 23)]
    changes = table(['Agency', 'Country', 'New', 'Doubted on a second look', ''], [[L(a, '#') + sub('Could change the lead'), c, n, d, btns(btn('Check changes'))] for a, c, n, d in ch],
                    title='Agencies with changes', tone='accounts', sub='999+, 2 hidden because they are in FlytForce', action=tb('Show all (1191)'), right=(2, 3), minw=820,
                    howto='New answers wait on these agencies. Open one to check its changes in one go.')
    na = [('Statnett SF', 'Framework agreement for supply and service of drones', '… and service of drones Buyer: <b>Statnett SF</b> (NOR), OSLO Published: 2026-0…', '1 Nov 2026'),
          ('Montgomery County Police Department', 'Drone as First Responder Program - Montgomery County Police Department - Montgomery County, MD', '…The mission of the <b>Montgomery County Police Department</b> \'s Drone as First Responder (D…', '1 Nov 2026'),
          ('Vejdirektoratet', 'DT-AG.R10 Rammeaftale om luftbårne ydelser, ortofoto og punktskyer', '…ortofoto og punktskyer Buyer: <b>Vejdirektoratet</b> (DNK), København V Published:…', '1 Nov 2026'),
          ('Radiation and Nuclear Safety Authority', 'Remotely Operated Ground (UGV) and Aerial (UAV) Platforms with Ionizing Radiation Measurement Equipment', '…preparing in cooperation with <b>Radiation and Nuclear Safety Authority</b> (hereinafter "STUK") the proc…', '1 Nov 2026'),
          ("Direction Générale de l'Armement / DOMN / Service des achats de l'Armement", '238968-2026 - Competition - TED', "…th negotiation Buyer Buyer: <b>Direction Générale de l'Armement / DOMN / Service des achats de l'Armement</b> Email: dga-domn-s2a-achats-a…", '3 Nov 2026')]
    new = table(['Name', 'Named on', 'Date', ''], [[f'<b>“{n}”</b><div class="lb" style="margin-top: 4px; max-width: 420px">{q}</div>', L(p, 'V8_SavedPage', False), f'<span style="white-space: nowrap">{d}</span>',
                                                   btns(btn('Add to the universe'), btn("It's an existing one"), btn('Not relevant'), btn('Block'))] for n, p, q, d in na],
                title='New agencies', tone='accounts', sub='999+', action=tb('Show all (3972)'), minw=1100,
                howto="Names of organisations we don't have yet. Add them, match them, or set them aside.")
    un = [(t, s) for t, s in PAGES[6:10]]
    unassigned = table(['Page', 'Added'], [[L(t, 'V8_SavedPage', False) + sub(s), '12 Nov 2026'] for t, s in un], title='Unassigned pages', tone='review', sub='291', action=tb('Show all (291)'), minw=760,
                       howto='Saved pages that no agency is matched on yet. Open one and mark the agency in it.')
    body = hdr('Today', 'To do <span class="mu n" style="font-size: 15px; font-weight: 400; letter-spacing: 0">23515 waiting</span>', 'Start with the agencies that have changes, then add new agencies and place the pages no agency is matched on.') + add + changes + new + unassigned
    out('V8_Todo', 'To do', '/todo', [('To do', None)], body,
        'Agencies with changes, New agencies and Unassigned pages each become a table in a card, with Show all as the card link. Add a page becomes a card. Save page is the only amber button; Add to the universe becomes a plain button.', 2400)

# =====================================================================
CH = [('Sébastien Dauchy', 'chef de corps', 'Police zone Mouscron (5317)', 'Internal advocate', 'Not known'),
      ('Jean-Michel Joseph', 'chef de zone', 'Police zone Mouscron (5317)', 'Internal advocate', 'Not known'),
      ('Dominique Debrauwere', 'commissaire-divisionnaire', "Police zone du Val de l'Escaut (5320)", 'Internal advocate', 'Command staff'),
      ('Karin Vanhooren', 'korpschef', 'Police zone Bredene/De Haan (5450)', 'Economic buyer', 'Agency head'),
      ('Annick De Ridder', 'Vice-Mayor of the City of Antwerp and President of the board of directors of Port of Antwerp-Bruges', 'Port of Antwerp-Bruges', 'Economic buyer', 'Agency head'),
      ('Jacques Vandermeiren', 'CEO Port of Antwerp-Bruges', 'Port of Antwerp-Bruges', 'Economic buyer', 'Not known'),
      ('Fabrice Curto', 'korpschef a.i', 'Police zone Sint-Truiden - Gingelom - Nieuwerkerken (5376)', 'Internal advocate', 'Agency head'),
      ("Koen D'Hondt", 'hoofdcommissaris en korpschef', 'Police zone Schelde-Leie (5419)', 'Internal advocate', 'Agency head'),
      ('Stijn Samyn', 'het hoofd van het droneteam', 'Police zone Polder (5460)', 'Internal advocate', 'Not known'),
      ('Hans Hoskens', 'waarnemend zonechef', 'Police zone Noorderkempen (5363)', 'Internal advocate', 'Not known'),
      ('Pascal Neyman', 'commissaire divisionnaire', 'Police zone Nivelles-Genappe (5267)', 'Internal advocate', 'Command staff'),
      ('Dirk De Paepe', 'Chief of Police', 'Police zone Lokeren (5434)', 'Internal advocate', 'Agency head'),
      ('Philip Pirard', 'Chief of Police', 'Police zone Limburg Regio Hoofdstad (5907)', 'Internal advocate', 'Agency head'),
      ('Marjorie Higuera Y Vidal', 'commissaire divisionnaire', 'Police zone Lesse et Lhomme (5313)', 'Economic buyer', 'Command staff'),
      ('Arnaud Capelle', 'directeur opérationnel de la zone de police Lesse et Lhomme', 'Police zone Lesse et Lhomme (5313)', 'Internal advocate', 'Command staff'),
      ('Patrice De Mets', 'korpschef', 'Police zone Geraardsbergen/Lierde (5428)', 'Internal advocate', 'Agency head'),
      ('Jean-Yves Schul', 'le Chef de la Zone de Police de Gaume', 'Police zone Gaume (5299)', 'Internal advocate', 'Not known')]

def champions():
    f = filters(['Status', 'Buying role', 'Agency country', 'Owner', 'Group by'], search=None).replace('<button class="tb">Clear</button>', check('Show closed'))
    rows = [[L(p, '#') + sub(r), L(a, '#', False) + sub('Belgium'), tag('Possible champion', 'leads'), mu('Not set'), b, lv, mu('Never'), '<span style="font-size: 13px">p3-test-approver@flytbase.com</span>', '<span style="white-space: nowrap">4 Nov 2026</span>'] for p, r, a, b, lv in CH]
    tbl = table(['Person', 'Agency', 'Status', 'Part in the program', 'Buying role', 'Level', 'Last checked in role', 'Owner', 'Added'], rows, title='Champions', tone='leads',
                sub='2 hidden because they are in FlytForce', select=True, minw=1180, foot='1–17 of 27, newest first')
    body = hdr('Records, DFR', 'Champions', "People with a proven role in an agency's drone program, and where each one stands. Open a person to change roles or confirm a champion.", count='27') + f + tbl
    out('V8_Champions', 'Champions', '/champions', [('Champions', None)], body,
        'The champions list becomes one table in a card with select-all and a footer with the count. Possible champion takes the Champion green. Filters stay above the card.', 2400)

def briefs():
    c = card(empty('No brief yet', 'Qualify a lead on the Leads page, then write its Champion Brief.'), title='Champion Briefs', tone='leads', flush=True, sub='0')
    body = hdr('Hand-off', 'Champion Briefs', 'One per qualified lead: five answers written by a person from the accepted facts, frozen at Ready with the facts it cites. This is the pack sales gets.', count='0') + c
    out('V8_Briefs', 'Champion Briefs', '/briefs', [('Briefs', None)], body,
        'No brief exists yet, so the empty state stays with its words, now inside a card in the Leads colour.', 900)

# =====================================================================
def notice(head, title, buyer, meta, amount='', note='', button=True):
    b = '<div><button class="btn">Bid/No-Bid</button></div>' if button else ''
    return (f'<div style="background: #FFFFFF; border: 1px solid {LINE}; border-radius: 10px; padding: 12px; display: flex; flex-direction: column; gap: 6px; font-size: 13px; line-height: 18px">'
            f'<div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 8px"><b>{head}</b><button class="btn" aria-label="More" style="min-height: 36px; padding: 0 12px">…</button></div>'
            f'{L(title, "#", False)}<span class="mu">{buyer} <span style="float: right">{meta}</span></span>{f"<span>{amount}</span>" if amount else ""}{f"<span class=\"mu\">{note}</span>" if note else ""}{b}</div>')

def lane(name, count, about, items):
    ink, soft = TONES['signals']
    return (f'<div style="flex: 1 1 0; min-width: 0; background: {FILL}; border-radius: 12px; padding: 12px; display: flex; flex-direction: column; gap: 10px; align-self: flex-start">'
            f'<div><b>{name}</b> <span class="mu">{count}</span>{sub(about)}</div>{"".join(items)}</div>')

def tenders():
    tbs = tabs([('Notices', '#'), ('Bids', '#')], 'Notices')
    vs = views([('All', 90), ('Act now', 1), ('Bid/No-Bid pending', 22), ('Planning', 3), ('Unmatched buyers', 46), ('Added this week', 18)])
    f = filters(['Country', 'Buyer', 'Technology mentioned', 'Source', 'Hidden (422)'], search='Title, buyer, supplier, re')
    board = '<div style="display: flex; gap: 12px; align-items: flex-start">' + ''.join([
        lane('Planning', 3, 'Prior information and market engagement', [notice('', 'Request for Information - Fiber Cables and Reels for UAV', 'Norwegian Defence M…', 'Tier 2, NO', note='Bids: Bid/No-Bid pending', button=False),
                                                                        notice('', 'REQUEST FOR INFORMATION (RFI) - Procurement of UAS (multirotor…', 'Norwegian Defence M…', 'Tier 2, NO'),
                                                                        notice('', 'Market survey - Drone systems', 'Norwegian Police Shar…', 'Tier 2, NO')]),
        lane('Act now', 1, 'Open, closing date within 14 days', [notice('Closes in 14 days', 'Alertagran 7: Comprehensive Emergency Drone System', 'Consejería de Área de Medio …', 'ES', '€890.4K', 'Original title: Alertagran 7: sistem…')]),
        lane('Open', 21, 'Open notices', [notice('Closes in 59 days', 'Remotely Operated Ground (UGV) and Aerial (UAV) Platforms with…', 'National Emergency Su…', 'Tier 2, FI', '€11M', '2 notices'),
                                          notice('Closing date: not stated', 'F.D 77/2026 The Acquisition and Operational Deployment of Two…', 'Cyprus Police, Unmatched', 'CY', '€20M')]),
        lane('Closed', 18, 'Closing date passed; no award notice yet', [notice('Closing date 6 Nov 2026', 'UAS, inspection ROV, accessories and support', 'Swedish Maritime Adm…', 'Tier 2, SE', 'SEK 6M, Technologies mentioned: Dock (maker not named)', 'Original title: UAS, Inspektions-RO…', button=False),
                                                                          notice('Closing date 17 Sept 2026', 'SUPPLY OF UNMANNED VEHICLES (DRONES) FOR THE HELLENIC…', 'Υπουργείο Ναυτιλίας και Νησι…', 'GR', '€34.8M', '2 notices', button=False)]),
    ]) + '</div>'
    boardc = card(board, title='Notices', tone='signals', sub='By stage')
    SUP = [('Skydata Oy', 2, 'FI'), ('Artelia A/S', 1, 'DK'), ('COBBS Industries B.V.', 1, 'NL'), ('Copter-Expert.GmbH', 1, 'DE'), ('COWI A/S', 1, 'DK'), ('DP-DYNAMIC GmbH', 1, 'DE'),
           ('Droners ApS', 1, 'DK'), ('E.J. BUSUTTIL LIMITED', 1, 'MT'), ('Geopartner Landinspektører A/S', 1, 'DK'), ('Globe UAV GmbH', 1, 'DE'), ('Hanner &amp; Hanniel, Lda', 1, 'PT'),
           ('Ktv Group AS', 1, 'NO'), ('LANDINSPEKTØRFIRMAET LE34 A/S', 1, 'DK'), ('LEICA GEOSYSTEMS TECHNOLOGY A/S', 1, 'DK'), ('Lidarite Oy', 1, 'FI'), ('Mikkelin Valokuvausliike Oy', 1, 'FI'),
           ('NERAMO DISTRIBUTION', 1, 'RO'), ('OPTOELECTRONICA 2001', 1, 'RO'), ('Rambøll Danmark A/S', 1, 'DK'), ('SERVICIOS AEREOS DE RESCATE CON DRONES S.L', 1, 'ES')]
    sup = table(['Supplier', 'Awards', 'Countries', 'Technologies mentioned'], [[s, n, c, mu('—')] for s, n, c in SUP], title='Awarded suppliers (last 12 months)', tone='signals', right=(1,), minw=760,
                howto='From contract award notices. Technologies are shown only where a notice mentions them, with its words.')
    body = page_header('Tenders', 'Tender notices from your data sources: planning, open, awarded and cancelled notices, with Bid/No-Bid decisions and win/loss.') + tbs + vs + f + boardc + sup
    out('V8_Tenders', 'Tenders', '/tenders', [('Tenders', None)], body,
        'The notice board sits in one card in the Signals colour; each stage column stays grey with white notice cards. Awarded suppliers (last 12 months) becomes a table in a card, with its note under "How to read this table".', 2400)

def waivers():
    note = card('<p style="margin: 0">The FAA publishes Part 107 waivers only. Police COAs (public aircraft operations) are not public, so an agency can fly drones without appearing here.</p>')
    kpis = grid([stat('Issued in the last 30 days', '0', tone='signals'), stat('Expiration date: next 90 days', '0', tone='signals'), stat('Technologies mentioned: DJI Dock', '0', tone='signals'),
                 stat('Competitor dock named', '0', tone='signals'), stat('Unmatched operators', '53', tone='accounts'), stat('Warm introduction or nearby customer', '0', tone='contacts')], cols=3)
    CAM = 'Camera law (WPA art. 25/4): prior permission for a visible mobile camera (drone)'
    W = [('Blankenberge', None, '3474e8ac-9c97-56ce-b3f2-1568c3e12ae3', '16 Dec 2025', CAM),
         ('Police zone La Mazerine (5269)', 'Tier 3', 'secretariat-general-cabinet-du-bourgmestre-zone-de-police-la-mazerine-demande-da', '10 Nov 2025', CAM),
         ('Police zone La Mazerine (5269)', 'Tier 3', 'cabinet-du-bourgmestre-demande-dautorisation-pour-lutilisation-dune-camera-mobil', '4 Nov 2025', CAM),
         ('Police zone La Mazerine', None, 'demande-dautorisation-pour-lutilisation-dune-camera-mobile-visible-usage-dun-dro', '22 Oct 2025', CAM),
         ('Waregem', None, 'bb57e995-cb6c-5b45-a4ad-eff2ad133328', '3 Jun 2025', CAM),
         ('Police zone Mira', None, 'e84d5619-1a68-58ca-9950-21a00905ef3a', '6 May 2025', CAM),
         ('Police zone Brussel HOOFDSTAD Elsene', None, 'skeyes press release 25 Apr 2025', '25 Apr 2025', 'Flight approval: drone-in-a-box operations'),
         ('Police zone Mira', None, '05703ba6-5a15-51c8-9013-6c24d1e42abf', '16 Apr 2025', CAM),
         ('Police zone La Mazerine (5269)', 'Tier 3', 'cabinet-du-bourgmestre-zone-de-police-la-mazerine-ndeg5269-utilisation-dune-came', '21 May 2024', CAM),
         ('Rixensart', None, 'demande-dautorisation-pour-lutilisation-dune-camera-mobile-visible-usage-dun-dro', '24 Apr 2024', CAM),
         ('La Hulpe', None, 'affaires-generales-zone-de-police-images-camera-mobile-montee-sur-drone-accord-d', '23 Apr 2024', CAM),
         ('Police zone AMOW', None, 'dc08ade0-b89c-11ef-9163-bf56312fb07f', '18 Dec 2023', CAM),
         ('Police zone AMOW', None, '0aa0a090-b89d-11ef-9163-bf56312fb07f', '4 Dec 2023', CAM)]
    rows = []
    for op, tier, num, iss, reg in W:
        who = (L(op, '#') + sub(f'{tier}, Other')) if tier else (f'<b>{op}</b>' + sub('Unmatched, Other'))
        act = f'{tb("View certificate")}<span style="margin-left: 12px">{tb("Add as fact") if tier else mu("Add as fact")}</span>' + ('' if tier else sub('Match the operator to an account first (open the certificate and match the name).'))
        rows.append([who, f'<span style="font-size: 13px; overflow-wrap: anywhere">{num}</span>', f'<span style="white-space: nowrap">{iss}</span>', mu('—'), f'<span style="font-size: 13px">{reg}</span>', act])
    tbl = table(['Operator', 'Waiver number', 'Issued', 'Expiration date', 'Regulations waived', ''], rows, title='Waivers', tone='signals', sub='Newest first', minw=1120, foot='1–13, newest first')
    body = (page_header('Waivers', 'Certificates of Waiver issued to public-safety operators: who is cleared to fly beyond sight, at night or over people, and until when. Read as buying signals.')
            + note + kpis + f'<div>{form("Show", sel(["All"], "250px"))}</div>' + tbl)
    out('V8_Waivers', 'Waivers', '/waivers', [('Waivers', None)], body,
        'The six counts become KPI tiles in the Signals colour (Unmatched operators in Accounts blue). The waiver list becomes one table in a card with Operator, Waiver number, Issued, Expiration date and Regulations waived columns.', 2400)

# =====================================================================
def research():
    tbs = tabs([('Ask the researcher', '#'), ('Feeds', '#'), ('News alerts 272', '#'), ('Hidden pages', '#'), ('Research runs', '#')], 'Feeds')
    sw = [('All feeds', True), ('Official registers (TED)', True), ('News per agency (Google News)', True), ('Agency websites', True)]
    switches = table(['Switch', 'Status'], [[f'<b>{n}</b>', dot('On', 'ok') if on else dot('Off', 'off')] for n, on in sw], title='Switches', tone='settings',
                     action='<div style="display: flex; gap: 12px; flex-wrap: wrap"><button class="btn">Create watches for every agency</button><button class="btn">Run the feeds that are due</button></div>',
                     minw=560, howto='All feeds, then each lane. Off stops new runs; saved pages stay. Every change is logged.')
    REG = [('EU tenders (TED): BE', 'BE', '3 Nov 2026'), ('EU tenders (TED): LV', 'LV', '1 Nov 2026'), ('EU tenders (TED): EE', 'EE', '1 Nov 2026'),
           ('EU tenders (TED): SE', 'SE', '1 Nov 2026'), ('EU tenders (TED): FI', 'FI', '1 Nov 2026'), ('EU tenders (TED): DK', 'DK', '1 Nov 2026')]
    regs = table(['Feed', 'Country', 'Schedule', 'Last run', 'Status'], [[L(n, 'V8_ResearchFeed', False) + sub('Official register'), c, 'Every day', d, dot('On', 'ok')] for n, c, d in REG],
                 title='Official registers', tone='markets', sub='8 feeds', minw=760, foot='1–6 of 8',
                 howto='Official notices: money, procurement stage, dates. The strongest proof. Data sources are added in Settings › Data sources.')
    NEWS = [('Research ES · Full research 12 Nov: Google News', 'ES'), ('Research PL · Full research 12 Nov: Google News', 'PL'), ('Research FR · Full research 12 Nov: web search', 'FR'),
            ('Research FR · Full research 12 Nov: Google News', 'FR'), ('Research SE · Full research 12 Nov: web search', 'SE'), ('Research TR · Full research 12 Nov: web search', 'TR'),
            ('News: BE (nl)', 'BE'), ('News: BE (fr)', 'BE')]
    news = table(['Feed', 'Country', 'Schedule', 'Last run', 'Status', ''], [[L(n, 'V8_ResearchFeed', False) + sub('Topic search'), c, 'Every day' if n.startswith('News:') else 'Every 90 days', '12 Nov 2026' if not n.startswith('News:') else mu('—'), dot('On', 'ok'), btns(btn('Run now'))] for n, c in NEWS],
                 title='News', tone='signals', sub='770 feeds', minw=900, foot='1–8 of 770',
                 howto="Topic searches that find agencies we don't know yet. News alerts per agency are listed under their own tab.")
    sites = card(empty('No feed in this lane yet.', "The agency's own newsroom: primary evidence."), title='Agency websites', tone='accounts', flush=True, sub='0 feeds')
    body = hdr('Discovery', 'Research', 'Feeds ask an index a fixed question (news about an agency in its own language, the EU tender register) and save only the pages they return, exactly like a pasted URL. Every saved page waits for a person in To do.') + tbs + switches + regs + news + sites
    out('V8_Research', 'Research', '/research', [('Research', None)], body,
        'Today this page fails to load (statement timeout), so the board is drawn from the page code with real feeds. Switches and each lane (Official registers, News, Agency websites) become a table in a card. On shows a green dot.', 2400)

def research_feed():
    head = (crumb_line([('Research', 'V8_Research'), ('Watch: Brussels South Charleroi Airport', None)]) + '<h1>Watch: Brussels South Charleroi Airport</h1>'
            + f'<span class="lb">News alerts, News, {L("Brussels South Charleroi Airport", "#", False)}</span>')
    status = table(['Feed', 'Status', 'Switch', ''], [[L('Watch: Brussels South Charleroi Airport', '#', False) + sub('News alerts, BE, nl, every 7 days, this week 0 pages, turned into facts 0, cost this month $0.00'),
                                                        dot('On, not run yet', 'off'), check('On', True), btns(btn('Run now'))]], title='Status', tone='settings', sub='Switch, last run, pages, facts and cost.', minw=820)
    cad = card('<p class="mu" style="margin: 0">How often it runs and how many pages it may save per run and per month. A run that hits a cap stops and says why.</p>'
               + f'<div style="display: flex; gap: 16px; align-items: flex-end; flex-wrap: wrap">{form("Every N days", inp("", "140px", "7"))}{form("Pages per run", inp("", "140px", "10"))}{form("Pages per month", inp("", "160px", "150"))}<button class="btn">Save</button></div>',
               title='Cadence and budget', tone='settings')
    Q = ['"Brussels South Charleroi Airport" (drone OR drones OR onbemand) (drone-in-a-box OR dronestation OR dock)', '"Brussels South Charleroi Airport" (drone OR drones OR onbemand)',
         '"Brussels South Charleroi Airport" (DJI OR "Dock 2" OR "Dock 3")', 'site:brussels-charleroi-airport.com (drone OR drones)']
    queries = table(['Query', 'Language', 'Country'], [[f'<code style="font-size: 13px">{E(q)}</code>', 'nl', 'BE'] for q in Q], title='Queries', tone='signals', minw=760,
                    howto="What this feed asks the index. Edit an agency's queries on its page; a hand-edited query is locked from automation.")
    runs = card(empty('Not run yet.', 'Newest first. A run where the index itself failed is Failed, never a success with zero.'), title='Runs', tone='settings', flush=True)
    found = card(empty('No page yet.', 'The last 100. The word sort and the relevance hint decide only where a page shows; a person decides what it means.'), title='Pages found', tone='review', flush=True, sub='0')
    body = f'<header style="display: flex; flex-direction: column; gap: 6px">{head}</header>' + status + cad + queries + runs + found
    out('V8_ResearchFeed', 'Research feed', '/research/feeds/[id]', [('Research', 'V8_Research'), ('Watch: Brussels South Charleroi Airport', None)], body,
        'Status and Queries become tables in cards; Cadence and budget becomes a card. Runs and Pages found have no rows yet for this watch, so their empty states stay, now inside cards.', 1500)

# =====================================================================
def blocked():
    f = (f'<div style="display: flex; gap: 12px; flex-wrap: wrap; align-items: flex-end">{form("Find", inp("Name, website or note", "260px"))}<button class="btn">Search</button>'
         f'{form("What", sel(["Everything"], "200px"))}{form("Strength", sel(["Block and Never"], "200px"))}{check("Show unblocked history")}</div>')
    B = [('blk-e03ebc1408.secura.invalid', 'Website', 'Blocked', 'Not relevant to us', '12 Nov 2026', '1 time', 'last 12 Nov 2026'),
         ('Twice zghhqpsplm', 'Name spelling, Organisation', 'Never', 'Not relevant to us', '12 Nov 2026', 'Not yet', ''),
         ('Decide fhshzbxbdb', 'Name spelling, Organisation', 'Blocked', 'Not relevant to us', '12 Nov 2026', '2 times', 'last 12 Nov 2026'),
         ('Soft Block hdzwdxcdls', 'Name spelling, Person', 'Blocked', 'Not relevant to us', '12 Nov 2026', '1 time', 'last 12 Nov 2026'),
         ('Rival Drones qtmsdpzhnm', 'Name spelling, Organisation', 'Never', 'Competitor', '12 Nov 2026', '1 time', 'last 12 Nov 2026'),
         ('blk-8735016c68.secura.invalid', 'Website', 'Blocked', 'Not relevant to us', '12 Nov 2026', '1 time', 'last 12 Nov 2026'),
         ('Twice sxqpwljpfn', 'Name spelling, Organisation', 'Never', 'Not relevant to us', '12 Nov 2026', 'Not yet', ''),
         ('Unblock trgwrjrdxz', 'Name spelling, Organisation', 'Blocked', 'Not relevant to us', '12 Nov 2026', 'Not yet', ''),
         ('Decide qgxmtsbqnz', 'Name spelling, Organisation', 'Blocked', 'Not relevant to us', '12 Nov 2026', 'Not yet', ''),
         ('Soft Block rqlfdspwhq', 'Name spelling, Person', 'Blocked', 'Not relevant to us', '12 Nov 2026', 'Not yet', ''),
         ('Rival Drones lhkkwxvwrc', 'Name spelling, Organisation', 'Never', 'Competitor', '12 Nov 2026', 'Not yet', ''),
         ('blk-c9ef8ef7f4.secura.invalid', 'Website', 'Blocked', 'Not relevant to us', '10 Nov 2026', '1 time', 'last 10 Nov 2026'),
         ('Twice swqpklqrdg', 'Name spelling, Organisation', 'Never', 'Not relevant to us', '10 Nov 2026', 'Not yet', ''),
         ('Unblock djldmktxxz', 'Name spelling, Organisation', 'Blocked', 'Not relevant to us', '10 Nov 2026', '1 time', 'last 10 Nov 2026'),
         ('Decide jswzwjbfhw', 'Name spelling, Organisation', 'Blocked', 'Not relevant to us', '10 Nov 2026', '2 times', 'last 10 Nov 2026'),
         ('Soft Block sndcttkjkz', 'Name spelling, Person', 'Blocked', 'Not relevant to us', '10 Nov 2026', '1 time', 'last 10 Nov 2026'),
         ('Rival Drones xlzpjnztrl', 'Name spelling, Organisation', 'Never', 'Competitor', '10 Nov 2026', '1 time', 'last 10 Nov 2026')]
    rows = [[f'<b>{w}</b>' + sub(k), f'<span style="color: {DANGER}; font-weight: 500">Never</span>' if s == 'Never' else s, why, 'test', '<span style="font-size: 13px">p3-test-member@flytbase.com</span>',
             f'<span style="white-space: nowrap">{d}</span>', (cb + sub(last)) if last else mu(cb), tb('Unblock')] for w, k, s, why, d, cb, last in B]
    tbl = table(['What', 'Strength', 'Why', 'Note', 'Blocked by', 'When', 'Came back', ''], rows, title='Blocked', tone='settings', sub='17', minw=1100, foot='1–17 of 17, newest first')
    intro = ('<p style="margin: 0"><b>Block:</b> If it comes back (a new page, an import, AI) it waits in To do › Came back for you to decide.</p>'
             '<p style="margin: 0"><b>Never:</b> Dropped silently whenever it comes back. Only counted.</p><span class="lb">Anyone can unblock. Every change is kept in the history.</span>')
    body = f'<header style="display: flex; flex-direction: column; gap: 6px"><span class="lb">Library</span><h1>Blocked <span style="color: {MUT}; font-weight: 500">17</span></h1>{intro}</header>' + f + tbl
    out('V8_Blocked', 'Blocked', '/blocked', [('Blocked', None)], body,
        'The blocked list becomes one table in a card in the Settings colour, with the count in the title row and "newest first" in the footer. Never keeps its red word; Unblock stays a text button on each row.', 1900)

def reports():
    tbs = tabs([('Weekly output', '#'), ('Claim quality', '#'), ('AI and collectors', '#')], 'Weekly output')
    R = [('16 Nov', 0, 0, 0, 0), ('9 Nov', 1, 471, 0, 0), ('2 Nov', 3, 3659, 0, 0), ('26 Oct', 0, 6, 0, 0), ('19 Oct', 0, 0, 0, 0), ('12 Oct', 0, 0, 0, 0), ('5 Oct', 0, 0, 0, 0), ('28 Sept', 0, 0, 0, 0)]
    tbl = table(['Week of', 'Facts triaged', 'AI suggestions approved', 'Leads qualified', 'Briefs Ready'], [[w, a, b, c, d] for w, a, b, c, d in R], title='Weekly output', tone='dashboard',
                right=(1, 2, 3, 4), minw=760, howto='Sent, Replies, Meetings: On hold (outreach is not built: owner decision 1).')
    body = page_header('Reports', 'Weekly output, claim quality, and AI and collectors, from the data as it is now. Each count links to its list.') + tbs + tbl
    out('V8_Reports', 'Reports', '/reports', [('Reports', None)], body,
        'Weekly output becomes a table in a card with right-aligned numbers; the outreach note moves under "How to read this table".', 1300)

# =====================================================================
def imports_research():
    up = card('<p class="mu" style="margin: 0">A JSON file in the answer format (see below): one agency per set, with its pages and answers. Up to 100 agencies and 5 MB. Each page is fetched and saved as you upload, so a long file can take a few minutes.</p>'
              + form('JSON file (required)', '<input type="file">', 'Answers that fail a check are listed with the reason and never stored.') + '<div><button class="pri">Upload and check</button></div>', title='Upload answers', tone='settings')
    code = '''{
  "sets": [{
    "account": { "name": "Alberta RCMP (K Division)", "country": "CA",
                 "nameWords": "Alberta RCMP", "sourceUrl": "https://rcmp.ca/en/alberta/news/2026/10/4357682" },
    "pages": [{ "url": "https://rcmp.ca/en/alberta/news/2026/10/4357682", "publisher": "agency" }],
    "people": [{ "name": "Paul Bruce", "sourceUrl": "https://rcmp.ca/en/gazette/...", "title": "manager for the drone program" }],
    "answers": [
      { "group": "stage1", "question": "stage", "field": "stage", "value": "deployed",
        "words": "Launched on June 18, 2026, the DFR program deploys drones to calls for service", "sourceUrl": "https://rcmp.ca/en/alberta/news/2026/10/4357682" },
      { "group": "stage1", "question": "date", "field": "date", "value": "2026-06-18",
        "words": "Launched on June 18, 2026", "sourceUrl": "https://rcmp.ca/en/alberta/news/2026/10/4357682" }
    ],
    "notStated": [{ "question": "dock", "field": "vendor", "reason": "no page names the maker" }]
  }]
}'''
    fmt = card('<p style="margin: 0; font-size: 13px; line-height: 18px">Five questions per agency: <b>dock</b> (vendor, model, count, site), <b>stage</b> (intent, pilot, procurement, deployed, expanded, ended), <b>money</b> (tender.title, tender.reference, tender.deadline, tender.portal, tender.estimatedValue, grant.programme, grant.amount), <b>people</b> (role, proofType, championRole, with the person\'s name) and <b>date</b> (YYYY-MM-DD, YYYY-MM or YYYY, in the same group as the fact it dates).</p>'
               '<p style="margin: 0; font-size: 13px; line-height: 18px">Every answer carries the exact words on one page. The value must sit inside the words (a number as written, a name, a place); a stage is a choice the words must justify, and “will” or “plans to” never give deployed. A date needs its year in the words; the page\'s own date does not count. Answers that break a rule are refused with the reason and never stored.</p>'
               + f'<div>{tb("JSON Schema for tools")}</div><pre style="margin: 0; background: {FILL}; border-radius: 10px; padding: 16px; font-size: 12px; line-height: 18px; overflow-x: auto">{E(code)}</pre>', title='The answer format', tone='settings')
    body = (crumb_line([('Back to Imports', '#'), ('Import research', None)]) + page_header('Import research', "Upload answers your research pipeline found, each with the exact words on its page. Every page is saved, every answer is checked against the saved text, and what passes waits on the agency's review screen for a person to accept. Nothing becomes a fact here.")
            + up + fmt)
    out('V8_ImportsResearch', 'Import research', '/imports/research', [('Imports', '#'), ('Import research', None)], body,
        'Upload answers and The answer format stay as two cards, now with icon tiles in the Settings colour. Upload and check is the one amber button.', 1300)

U = [('universe-va-national.csv', 1), ('universe-sm-municipalities.csv', 9), ('universe-sm-national.csv', 2), ('universe-mc-national.csv', 4), ('universe-ad-municipalities.csv', 6),
     ('universe-ad-national.csv', 2), ('universe-tr-civil-protection.csv', 81), ('universe-tr-police.csv', 80), ('universe-tr-national.csv', 3), ('universe-tr-municipalities.csv', 79),
     ('universe-tr-regional.csv', 81), ('universe-md-municipalities.csv', 11), ('universe-md-national.csv', 7), ('universe-ua-ports-airports.csv', 3), ('universe-ua-environment.csv', 1),
     ('universe-ua-ems.csv', 22), ('universe-ua-fire.csv', 23), ('universe-ua-police.csv', 24), ('universe-ua-national.csv', 3), ('universe-ua-regional.csv', 19)]

def universe():
    up = card('<p class="mu" style="margin: 0">A CSV file (UTF-8) with a first line naming the columns. Needed: <b>name</b> and <b>country</b> (a two-letter code like US or BE).</p>'
              '<p class="mu" style="margin: 0">Optional: agency_type, native_name, domain, region, source_list, parent. Up to 5,000 rows and 5 MB.</p>'
              + form('CSV file (required)', '<input type="file">', 'Rows with a problem are kept and shown, so you can see what to fix.') + '<div><button class="pri">Upload and check</button></div>', title='Upload a list', tone='accounts')
    rows = [[L(f, 'V8_UniverseBatch', False), '<span style="white-space: nowrap">12 Nov 2026</span>', dot('Finished', 'ok'), n, 0, n, 0, 0] for f, n in U]
    tbl = table(['File', 'Uploaded', 'State', 'Rows', 'Still to decide', 'Added', 'Matched', 'Skipped'], rows, title='Imports', tone='accounts', right=(3, 4, 5, 6, 7), minw=900, foot='1–20, newest first')
    body = (crumb_line([('Back to Imports', '#'), ('Import agencies', None)]) + page_header('Import agencies', 'Upload a list of agencies to research. Each row is checked against the agencies we already have before anything is added. New agencies start as “Not researched yet”.')
            + up + tbl)
    out('V8_Universe', 'Import agencies', '/imports/universe', [('Imports', '#'), ('Import agencies', None)], body,
        'Upload a list becomes a card in the Accounts colour. The list of uploaded files becomes a table in a card with right-aligned counts. Finished shows a green dot.', 1900)

def universe_batch():
    kp = grid([stat('New', '0', 'Will be added', tone='accounts'), stat('Matches', '0', 'Agencies we have', tone='accounts'), stat('Needs a decision', '0', 'Match, new or skip', tone='review'),
               stat('Invalid', '0', 'Fix in the file', tone='settings'), stat('Done', '215', '215 added, 0 matched, 0 skipped', tone='leads')], cols=5)
    f = f'<div style="display: flex; gap: 12px; flex-wrap: wrap; align-items: flex-end">{form("Find", inp("Agency name", "260px"))}<button class="btn">Search</button>{form("Show", sel(["Done", "Still to decide", "Invalid"], "240px"))}</div>'
    R = [(2, 'Norwegian Police Service', 'Politiet', 'NO, National police, politiet.no', None), (3, 'Agder Police District', 'Agder politidistrikt', 'NO, Local police, Agder', 'Politiet'),
         (4, 'Finnmark Police District', 'Finnmark politidistrikt', 'NO, Local police, Finnmark', 'Politiet'), (5, 'Innlandet Police District', 'Innlandet politidistrikt', 'NO, Local police, Innlandet', 'Politiet'),
         (6, 'Møre og Romsdal Police District', 'Møre og Romsdal politidistrikt', 'NO, Local police, Møre og Romsdal', 'Politiet'), (7, 'Nordland Police District', 'Nordland politidistrikt', 'NO, Local police, Nordland', 'Politiet'),
         (8, 'Oslo Police District', 'Oslo politidistrikt', 'NO, Local police, Oslo', 'Politiet'), (9, 'Sør-Vest Police District', 'Sør-Vest politidistrikt', 'NO, Local police, Rogaland / Vestland (Sunnhordland, Haugalandet)', 'Politiet')]
    rows = [[n, f'<b>{a}</b>' + sub(nat) + sub(d) + (sub('Parent account: ' + L('Norwegian Police Service', '#', False)) if p else ''), dot('Added', 'ok'), '<span class="lb">Added as</span><div>' + L(a, '#', False) + '</div>'] for n, a, nat, d, p in R]
    tbl = table(['Line', 'Agency', 'State', 'What we found'], rows, title='Rows', tone='accounts', sub='Show: Done', right=(0,), minw=860, foot='1–8 of 215')
    body = (crumb_line([('All imports', 'V8_Universe'), ('universe-no.csv', None)]) + '<header style="display: flex; flex-direction: column; gap: 6px"><h1>universe-no.csv</h1><span class="lb">Finished, uploaded 1 Nov 2026, 215 rows</span></header>'
            + kp + f + tbl)
    out('V8_UniverseBatch', 'Import batch', '/imports/universe/[id]', [('Imports', 'V8_Universe'), ('universe-no.csv', None)], body,
        'The five counts become KPI tiles. Today nothing is left to decide, so the board shows Show: Done with the real first rows of universe-no.csv in a table card. Added shows a green dot.', 1700)

# ---------- run ----------
SCREENS = [fact, saved_pages, saved_page, add_page, inbox, todo, champions, briefs, tenders, waivers, research, research_feed, blocked, reports, imports_research, universe, universe_batch]
if __name__ == '__main__':
    for fn in SCREENS:
        fn()
    json.dump(MANIFEST, open(os.path.join(HERE, 'manifest_d.json'), 'w'), indent=1, ensure_ascii=False)
    print(len(MANIFEST), 'boards:', ' '.join(m['file'] for m in MANIFEST))
