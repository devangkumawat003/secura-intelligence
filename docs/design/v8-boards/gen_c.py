# V8 boards, group c: Settings (every settings page) and the Jobs redesign.
# Run: python3 gen_c.py  -> writes V8_*.dc.html into ../canvas8/project/
import sys, os, json
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from kit8 import *

OUT = os.path.join(HERE, '..', 'canvas8', 'project')
os.makedirs(OUT, exist_ok=True)
HJ = os.path.join(HERE, 'heights.json')
HEIGHTS = json.load(open(HJ)) if os.path.exists(HJ) else {}
HC = os.path.join(HERE, 'heights_c.json')  # this group's own measured heights (heights.json is shared by every group)
if os.path.exists(HC):
    HEIGHTS.update(json.load(open(HC)))
MANIFEST = []

def H(name, default=1400):
    """Board height: the measured height rounded up to the next 10."""
    h = HEIGHTS.get(name + '.dc.html')
    return int(-(-h // 10) * 10) if h else default

def out(name, title, crumb, content, route, plan, drawer_html=None):
    h = H(name)
    crumbs = [('Settings', None)] if crumb is None else [('Settings', 'V8_Settings'), (crumb, None)]
    write(os.path.join(OUT, name + '.dc.html'), screen('Settings · ' + (crumb or 'AI agent'), 'Settings', crumbs, content, h, drawer=drawer_html))
    MANIFEST.append({'file': name + '.dc.html', 'title': title, 'route': route, 'h': h, 'plan': plan})

# ---------- shared pieces for this group ----------
SMENU = [
    ('Account', [('Profile', 'V8_SetProfile')]),
    ('Workspace', [('Members', 'V8_SetMembers')]),
    ('Data', [('Research sources', 'V8_SetSources'), ('Imports', 'V8_SetImports'), ('Data sources', 'V8_SetDataSources'), ('Scoring', 'V8_SetScoring'), ('Rank lists', 'V8_SetRankLists')]),
    ('AI', [('AI agent', 'V8_Settings'), ('AI features', 'V8_SetAIFeatures'), ('Logs', 'V8_SetAILogs'), ('Prompts', 'V8_SetPrompts'), ('Skills', 'V8_SetSkills'), ('Monitoring', 'V8_SetMonitoring')]),
    ('Integrations', [('CRM', 'V8_SetIntegrations')]),
    ('Administration', [('Audit log', 'V8_SetAudit'), ('Jobs', 'V8_Jobs'), ('Rule versions', 'V8_SetRules'), ('GDPR sign-off', 'V8_SetCompliance'), ('Other pages', 'V8_SetOtherPages')]),
]

def settings_menu(active):
    """The settings menu inside the content panel: groups and items as on screen; the active item in the settings tone."""
    ink, soft = TONES['settings']
    g = ''
    for grp, items in SMENU:
        links = ''
        for n, f in items:
            on = n == active
            st = f'background: {soft}; color: {ink}; font-weight: 600' if on else f'color: {INK}'
            cur = ' aria-current="page"' if on else ''
            links += f'<a href="{f}.dc.html"{cur} style="display: flex; align-items: center; min-height: 36px; padding: 0 12px; border-radius: 8px; text-decoration: none; font-size: 15px; {st}">{n}</a>'
        g += f'<div style="display: flex; flex-direction: column; gap: 0"><span class="lb" style="padding: 0 12px 4px">{grp}</span>{links}</div>'
    return f'<nav aria-label="Settings" style="flex: 0 0 200px; display: flex; flex-direction: column; gap: 20px">{g}</nav>'

def S(active, content):
    """A settings page: settings menu on the left, the page on the right."""
    return f'<div style="display: flex; gap: 40px; align-items: flex-start"><div style="flex: 0 0 200px">{settings_menu(active)}</div><div style="flex: 1 1 0; min-width: 0; display: flex; flex-direction: column; gap: 32px">{content}</div></div>'

STABS = lambda on: tabs([('Research sources', 'V8_SetSources'), ('AI agent', 'V8_Settings'), ('Members', 'V8_SetMembers')], on)
form = lambda lab, ctl, note='': f'<label style="display: flex; flex-direction: column; gap: 4px; min-width: 0"><span class="lb">{lab}</span>{ctl}{f"<span class=\"lb\">{note}</span>" if note else ""}</label>'
sel = lambda opts, w='': '<select class="sel"' + (f' style="width: {w}"' if w else '') + '>' + ''.join(f'<option>{o}</option>' for o in opts) + '</select>'
inp = lambda ph='', w='100%': f'<input class="sel" placeholder="{E(ph)}" style="width: {w}">'
row2 = lambda a, b: f'<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px">{a}{b}</div>'
switch_off = '<button class="tb">Switch off</button>'
switch_on = '<button class="tb">Switch on</button>'
T = lambda t, s: f'<b>{t}</b>{sub(s)}'

def kf(items, cols=4):
    """Key fields in a fixed number of columns (kit keyfields() wraps at 200px)."""
    k = ''.join(f'<div style="display: flex; flex-direction: column; gap: 2px; min-width: 0"><span class="lb">{l}</span><span class="n" style="font-size: 20px; line-height: 28px; font-weight: 600">{v}</span><span class="lb">{n}</span></div>' for l, v, n in items)
    return f'<div style="display: grid; grid-template-columns: repeat({cols}, minmax(0, 1fr)); gap: 24px; padding: 16px 0; border-top: 1px solid {LINE}; border-bottom: 1px solid {LINE}">{k}</div>'

def kv(items):
    """Small label/value rows (used on cards and drawers)."""
    return '<div style="display: flex; flex-direction: column">' + ''.join(f'<div style="display: grid; grid-template-columns: 76px minmax(0, 1fr); gap: 12px; padding: 6px 0; border-top: 1px solid {LINE}"><span class="lb">{a}</span><span style="font-size: 13px; line-height: 18px">{b}</span></div>' for a, b in items) + '</div>'

def toggle(label, on=True):
    """A real checkbox styled as a switch, labelled with what it switches."""
    ink = TONES['settings'][0]
    bg = OK if on else FAINT
    knob = 'left: 20px' if on else 'left: 2px'
    return (f'<label style="display: inline-flex; align-items: center; gap: 10px; min-height: 44px; cursor: pointer">'
            f'<input type="checkbox" role="switch"{" checked" if on else ""} aria-label="{E(label)}" style="position: absolute; opacity: 0; width: 1px; height: 1px">'
            f'<span aria-hidden="true" style="position: relative; width: 40px; height: 22px; border-radius: 11px; background: {bg}; flex: 0 0 auto"><span style="position: absolute; top: 2px; {knob}; width: 18px; height: 18px; border-radius: 50%; background: #FFFFFF; box-shadow: 0 1px 2px rgba(26,29,33,.2)"></span></span>'
            f'<span class="lb" style="color: {INK}">{"On" if on else "Off"}</span></label>')

# =====================================================================
def s_settings(name='V8_Settings', route='/settings', title='Settings · AI agent'):
    agents = table(['Agent', 'Job', 'Runs', 'Status', 'Switch'], [
        ['<b>Ask</b>', 'Answers from accepted facts; proposes changes for approval', 'When asked', dot('Live', 'ok'), toggle('Ask', True)],
        ['<b>Page reader</b>', 'Reads one saved page and suggests facts with quotes', 'Every new page', dot('Live', 'ok'), toggle('Page reader', True)],
        ['<b>Second reviewer</b>', 'Checks each suggestion against its page', 'Every suggestion', dot('Live', 'ok'), toggle('Second reviewer', True)],
        ['<b>Kundli</b>', 'Researches one account and writes the dossier', 'On click', dot('Live', 'ok'), toggle('Kundli', True)],
        ['<b>Signal summary</b>', 'Adds one cited line to each signal', 'Each new signal', dot('Live', 'ok'), toggle('Signal summary', True)],
    ], title='Agents', tone='ask', minw=820)
    sw = [('Extraction', 'Reads each new source and suggests facts for review.', '31 Oct 2026'),
          ('Verification', 'A second check that flags doubtful suggestions.', '31 Oct 2026'),
          ('Relevance scoring', 'Sorts new sources into relevant and low relevance.', '31 Oct 2026'),
          ('Research', 'Runs a research goal on one account.', '31 Oct 2026'),
          ('Discovery', 'Finds new accounts in a region.', '31 Oct 2026'),
          ('Ask', 'Turns a typed request into a research plan.', '31 Oct 2026'),
          ('Translation', 'Translates sources into English for reading.', '1 Nov 2026'),
          ('Researcher', 'The chat assistant. Every change it proposes needs your approval.', '1 Nov 2026'),
          ('Kundli', 'The research dossier for one account, on request.', '31 Oct 2026'),
          ('Signal summary', 'Adds one cited line to each signal.', '10 Nov 2026'),
          ('Contact summary', "The contact's Summary, from accepted facts.", '10 Nov 2026'),
          ('Country summary', 'The country Summary and Procurement summary, from accepted country facts.', '10 Nov 2026'),
          ('Why go', 'Why an edition is worth attending, from who presented or exhibited.', '10 Nov 2026'),
          ('Opening line and Why now', 'Drafts per campaign contact; a person approves before the contact is Ready.', '10 Nov 2026')]
    switches = table(['Agent', 'Status', 'Changed', 'Switch'], [[T(a, b), dot('Live', 'ok'), c, switch_off] for a, b, c in sw], title='Switches', tone='ask', minw=760)
    sched = table(['Job', 'Schedule', 'Last run', 'Status', ''], [
        [T('AI drift check on the test set', 'Monthly: re-run the test set on the live reader prompt'), 'Monthly', '<span class="mu">—</span>', dot('Live', 'ok'), ''],
        [T('AI quality check', 'Daily: pause a source or AI step whose acceptance stays under the threshold'), 'Daily', '<span class="mu">—</span>', dot('Live', 'ok'), ''],
        [T('AI text fields', 'AI text fields: rebuilds Account Brief, signal, contact, country and event texts whose accepted facts changed'), '<span class="mu">—</span>', '<span class="mu">—</span>', dot('Live', 'ok'), ''],
        [T('Argus sync, read-only', 'Read-only nightly sync from the Argus CRM'), 'Nightly', '12 Nov 2026', dot('Live', 'ok'), '<button class="tb">Run now</button>'],
    ], title='Scheduled jobs', tone='settings', action='<a class="tb" href="V8_Jobs.dc.html">Jobs</a>', minw=760)
    body = page_header('Settings', 'AI agent: what runs on its own, when, and the rules it keeps.', '<button class="btn">Switch all AI off</button>') + STABS('AI agent') + agents + switches + sched
    plan = 'Agents, Switches and Scheduled jobs each move into a card with a title row. Live shows a green dot. The settings menu marks AI agent in the settings colour.'
    if name != 'V8_Settings':
        plan = 'Same page as Settings (this address opens the AI agent tab). ' + plan
    out(name, title, None if name == 'V8_Settings' else 'AI agent', S('AI agent', body), route, plan)

def s_profile():
    prof = card(keyfields([('Name', 'Seed Bot (example data)', ''), ('Email', 'seed-bot@flytbase.com', ''), ('Role', tag('Admin'), '')]), title='Profile', tone='settings')
    body = page_header('Profile', 'Your name, email and role.') + prof
    out('V8_SetProfile', 'Settings · Profile', 'Profile', S('Profile', body), '/settings/profile',
        'Name, email and role sit in one card. The settings menu marks Profile in the settings colour.')

def s_members():
    inv = card(f'<div style="display: flex; gap: 12px; align-items: flex-end; flex-wrap: wrap">{form("Email", inp("name@flytbase.com", "280px"))}{form("Role", sel(["Member", "Approver", "Admin"], "280px"))}<button class="pri">Send invite</button></div><span class="lb">Their first Google sign-in with this email gets the role.</span>', title='Invite member', tone='contacts')
    rolesel = lambda r: f'{sel(["Member", "Approver", "Admin"]).replace(f"<option>{r}</option>", f"<option selected>{r}</option>")}<div><button class="tb">Change role</button></div>'
    can_admin = 'Everything, including settings and members'
    mem = table(['Name', 'Role', 'Can'], [
        [T('Devang Kumawat', 'devang.kumawat@flytbase.com'), rolesel('Admin'), can_admin],
        [T('p3-test-admin@flytbase.com', 'p3-test-admin@flytbase.com'), rolesel('Admin'), can_admin],
        [T('p3-test-approver@flytbase.com', 'p3-test-approver@flytbase.com'), rolesel('Approver'), 'Everything a member can, plus accept champions, set confidence by hand, qualify MQLs'],
        [T('p3-test-member@flytbase.com', 'p3-test-member@flytbase.com'), rolesel('Member'), 'Add pages, review suggestions, draft playbooks'],
        [T('Seed Bot (example data)', 'seed-bot@flytbase.com'), 'Admin', can_admin],
    ], title='Members', tone='contacts', foot='5 members', minw=760)
    pend = table(['Email', 'Role', 'Invited by', 'Invited'], [['<b>No pending invites.</b>', '', '', '']], title='Pending invites', tone='contacts', minw=640)
    roles = table(['Role', 'Can'], [['<b>Member</b>', 'Add pages, review suggestions, draft playbooks'], ['<b>Approver</b>', 'Also accept champions, set confidence by hand, qualify MQLs'], ['<b>Admin</b>', 'Also change settings, sources and members']], title='Roles', tone='settings', minw=560)
    body = page_header('Settings', 'Members and what each role can do.') + STABS('Members') + inv + mem + pend + roles
    out('V8_SetMembers', 'Settings · Members', 'Members', S('Members', body), '/settings/members',
        'Invite member becomes a card. Members, Pending invites and Roles each move into a card with a title row. The member count moves into the Members card footer.')

def s_sources():
    lv = [('Europe', '1 source', '—', False, '8', '3'), ('Belgium', '333 sources', '12 Nov 2026', True, '3,478', '1,020'),
          ('United Kingdom', '62 sources', '12 Nov 2026', True, '2,083', '263'), ('Norway', '50 sources', '12 Nov 2026', True, '1,779', '337'),
          ('Germany', '46 sources', '12 Nov 2026', True, '1,449', '129'), ('Denmark', '42 sources', '6 Nov 2026', True, '357', '56'),
          ('Netherlands', '31 sources', '12 Nov 2026', True, '1,044', '124'), ('Finland', '30 sources', '12 Nov 2026', True, '1,068', '87'),
          ('Iceland', '28 sources', '6 Nov 2026', True, '134', '21'), ('Sweden', '25 sources', '12 Nov 2026', True, '1,333', '74'),
          ('Spain', '23 sources', '12 Nov 2026', True, '1,548', '66'), ('Italy', '21 sources', '12 Nov 2026', True, '1,421', '30'),
          ('Poland', '20 sources', '12 Nov 2026', True, '1,283', '42'), ('France', '16 sources', '12 Nov 2026', True, '1,217', '26'),
          ('Czechia', '15 sources', '12 Nov 2026', True, '354', '10'), ('Switzerland', '15 sources', '6 Nov 2026', True, '193', '69'),
          ('Austria', '13 sources', '11 Nov 2026', True, '131', '12'), ('Ireland', '13 sources', '6 Nov 2026', True, '212', '33'),
          ('Luxembourg', '13 sources', '6 Nov 2026', True, '89', '19'), ('Greece', '13 sources', '12 Nov 2026', True, '243', '11'),
          ('Estonia', '12 sources', '6 Nov 2026', True, '96', '19'), ('Slovakia', '12 sources', '11 Nov 2026', True, '111', '36')]
    rows = [[L(n, '#'), 'Level', s, d, dot('On', 'ok') if on else dot('Off', 'off'), pr, pf, '<button class="tb">Add source</button>'] for n, s, d, on, pr, pf in lv]
    kfs = kf([('Status', dot('Not running', 'off'), 'Last run 12 Nov, 06:33 UTC. Start it on the laptop with npm run radar.'),
                    ('Runs today', '0', 'News 0, Agency site 0, Register 0'),
                    ('Pages saved today', '0', 'News 0, Agency site 0, Register 0'),
                    ('Accounts searched, last 14 days', '10', 'of 272, Failing sources: 11')])
    sched = card('<p class="mu" style="margin: 0">The radar searches every account on a set schedule: Tier 1–2, leads and Verified DJI docks daily, Tier 3 weekly, the rest every 14 days. Registers and country sources run daily. New pages are read by the AI and go to the Review queue.</p>' + kfs, title='Scheduled jobs', tone='markets', action='<a class="tb" href="V8_Jobs.dc.html">Jobs</a>')
    tbl = table(['Name', 'Lane', 'Schedule', 'Last run', 'Status', 'Pages read', 'Pages with facts', ''], rows, title='Research sources', tone='markets', right=(5, 6), minw=880)
    body = page_header('Settings', "Research sources: what the app checks, where, and how often. An account is researched with its country's sources plus every Europe source.", '<a class="pri" href="V8_SetAddSource.dc.html">Add source</a><button class="btn">Pause all research</button>') + STABS('Research sources') + sched + tbl
    out('V8_SetSources', 'Settings · Research sources', 'Research sources', S('Research sources', body), '/settings/sources',
        'The radar status block becomes a Scheduled jobs card with its four numbers. The level table moves into a card. On and Off show coloured dots.')

def s_add_source():
    f = ''.join([form('Name', inp('e.g. Doffin: police drone tenders')), form('Address', inp('Web address or feed address')),
                 row2(form('Level', sel(['Europe', 'Belgium', 'Norway', 'One account'])), form('Type', sel(['Saved search', 'News feed (RSS or Atom)', 'Tender register', 'List page with PDFs', 'Manual upload']))),
                 form("Watch for, in the source's language", inp('drone, dronestasjon, drone-in-a-box')),
                 row2(form('Applies to', sel(['All accounts in Europe', 'Some agency types', 'One account'])), form('Account', inp(''), 'Account id from its address (/accounts/...)')),
                 form('Agency types', '<select class="sel" multiple size="5" style="height: 96px; padding: 4px 10px"><option>Local police</option><option>National police</option><option>Ministry of interior</option><option>Fire</option><option>Ministry of defence</option></select>'),
                 row2(form('Schedule', sel(['Inherit from Europe (weekly)', 'Daily', 'Weekly', 'Monthly', 'By hand'])), form('Trust level', sel(['Strong', 'Primary (official record)', 'Weak']))),
                 row2(form('Notify', sel(['Only when a fact is accepted', 'Every new page', 'Never'])), '<span></span>')])
    before = card('<ul class="mu" style="padding-left: 18px"><li>The app records what the site\'s robots.txt says.</li><li>No logins, paywalls or bot checks are bypassed.</li><li>Fetching runs at about one page a second.</li></ul>', title='Before it runs', tone='settings')
    frm = card(f'<form style="display: flex; flex-direction: column; gap: 16px">{f}</form>', title='Add source', tone='markets')
    lay = f'<div style="display: flex; gap: 24px; align-items: flex-start; flex-wrap: wrap"><div style="flex: 3 1 480px; min-width: 0">{frm}</div><div style="flex: 1 1 240px; min-width: 0">{before}</div></div>'
    body = page_header('Add source', 'A source is checked on a schedule. Every page it finds is saved and read, and what it finds goes to the Review queue.', '<button class="pri">Add source</button><a class="tb" href="V8_SetSources.dc.html">Cancel</a>') + lay
    out('V8_SetAddSource', 'Settings · Add source', 'Add source', S('Research sources', body), '/settings/sources/new',
        'The form sits in one card and Before it runs in a second card beside it. Fields, order and words stay as today.')

def s_imports():
    rows = [[f'<b>Import accounts</b> <span class="lb">CSV</span>{sub("A list of agencies to research. You approve each new account.")}', '<button class="btn">Import accounts</button>'],
            [f'<b>Import research</b> <span class="lb">JSON</span>{sub("Answers from your research pipeline. Each one is checked against its source.")}', '<button class="btn">Import research</button>']]
    tbl = table(['File', ''], rows, title='Imports', tone='accounts', minw=640)
    body = page_header('Imports', 'Add accounts or research in bulk from a file.') + tbl
    out('V8_SetImports', 'Settings · Imports', 'Imports', S('Imports', body), '/settings/imports',
        'The two import rows move into one card. Buttons and words stay as today.')

def s_scoring():
    tiers = table(['Tier', 'SCUBA score', 'Can be qualified as a lead'], [
        ['<b>Tier 1</b>', '11–15', dot('Yes', 'ok')], ['<b>Tier 2</b>', '7–10', dot('Yes', 'ok')], ['<b>Tier 3</b>', '0–6', dot('No', 'off')]],
        title='Tiers', tone='accounts', sub='Scale, Clarity, Urgency, Budget, Authority', minw=560)
    intro = '<p style="margin: 0">Each account gets a SCUBA score (Scale, Clarity, Urgency, Budget, Authority) suggested from its verified facts. Parts set by hand are never changed.</p><div><button class="btn">Recalculate scores</button></div>'
    body = page_header('Scoring', 'How accounts are scored (SCUBA) and tiered.') + intro + tiers
    out('V8_SetScoring', 'Settings · Scoring', 'Scoring', S('Scoring', body), '/settings/scoring',
        'The tier line (Tier 1: 11–15, Tier 2: 7–10, Tier 3: 0–6) becomes a small Tiers table in a card, with which tiers can be qualified. Recalculate scores stays.')

def rank_lists_body():
    empty = card('<div style="display: flex; flex-direction: column; gap: 6px; padding: 8px 0 12px"><h3>No rank lists yet</h3><span class="mu">Add the ranks for a country so job titles there get the right level.</span></div>', title='Rank lists', tone='contacts')
    intro = '<p class="mu" style="margin: 0">Rank lists are typed in by hand for now. Once a list is approved, every job title at agencies in that country gets its level from it; titles that match no rank fall back to a guess from the job title.</p>'
    return page_header('Rank lists', "Each country's police and fire ranks, and the level each rank means.", '<button class="pri">New rank list</button>') + intro + empty

def s_rank_lists():
    out('V8_SetRankLists', 'Settings · Rank lists', 'Rank lists', S('Rank lists', rank_lists_body()), '/settings/rank-lists',
        'The empty state sits in a Rank lists card with its exact words. No rank list exists yet, so nothing is filled in.')

def s_ladders():
    out('V8_SetLadders', 'Settings · Rank lists (old address)', 'Rank lists', S('Rank lists', rank_lists_body()), '/settings/ladders',
        'This old address opens the Rank lists page, so the board is the same as Rank lists. The empty state sits in a card.')

def ds_table():
    ds = table(['Data source', 'Countries', 'Status', 'Last sync', 'Next sync', 'Notices', ''], [
        [L('TED (EU)', '#', False) + sub('Tenders Electronic Daily'), 'BE, DK, EE +4', dot('Overdue', 'ageing'), '3 Nov 2026', '2 Nov 2026', '166', '<button class="btn" aria-label="More actions for TED (EU)">…</button>'],
        [L('UK tenders (Find a Tender)', '#', False) + sub('OCDS API, Find a Tender'), 'GB', dot('Overdue', 'ageing'), '1 Nov 2026', '2 Nov 2026', '0', '<button class="btn" aria-label="More actions for UK tenders">…</button>'],
    ], title='Data sources', tone='markets', action='<button class="tb">What happens to a notice</button>', right=(5,), minw=820)
    return ds

def data_sources_body():
    gaps = [('France (FR)', '1122'), ('Poland (PL)', '1031'), ('Germany (DE)', '881'), ('Spain (ES)', '615'), ('Italy (IT)', '587'), ('Netherlands (NL)', '490')]
    gp = table(['Country', 'Accounts', 'Available on', ''], [[f'<b>{c}</b>', f'{n} accounts', 'TED', f'<button class="tb">Add TED for {c[-3:-1]}</button>'] for c, n in gaps],
               title='Coverage gaps', tone='markets', sub='Countries with accounts but no tender data source. Notices from these countries are not collected.', foot='&nbsp;', minw=640)
    gp = gp.replace('>Next page<', '>Show 30 more<')
    return page_header('Data sources', 'Tender notice data sources by country or portal. A data source syncs once its terms of use are reviewed and it is switched on.', '<button class="pri">Add data source</button>') + ds_table() + gp

def s_data_sources():
    out('V8_SetDataSources', 'Settings · Data sources', 'Data sources', S('Data sources', data_sources_body()), '/settings/data-sources',
        'The data source table and Coverage gaps each move into a card. Overdue shows an ochre dot. Show 30 more moves into the Coverage gaps footer.')

def s_registers_page():
    out('V8_SetRegisters', 'Settings · Data sources (old address)', 'Data sources', S('Data sources', data_sources_body()), '/settings/registers',
        'This old address opens the Data sources page, so the board is the same as Data sources. Both tables sit in cards and Overdue shows an ochre dot.')

def s_ai():
    s_settings(name='V8_SetAI', route='/settings/ai', title='Settings · AI agent')

FEATURES = [('Extraction', 'Reads each new source and suggests facts for review.'), ('Verification', 'A second check that flags doubtful suggestions.'),
            ('Relevance scoring', 'Sorts new sources into relevant and low relevance.'), ('Research', 'Runs a research goal on one account.'),
            ('Discovery', 'Finds new accounts in a region.'), ('Ask', 'Turns a typed request into a research plan.'),
            ('Translation', 'Translates sources into English for reading.'), ('Researcher', 'The chat assistant. Every change it proposes needs your approval.'),
            ('Kundli', 'The research dossier for one account, on request.'), ('Signal summary', 'Adds one cited line to each signal.'),
            ('Contact summary', "The contact's Summary, from accepted facts."), ('Country summary', 'The country Summary and Procurement summary, from accepted country facts.'),
            ('Why go', 'Why an edition is worth attending, from who presented or exhibited.'), ('Opening line and Why now', 'Drafts per campaign contact; a person approves before the contact is Ready.')]

def check(label, on=True):
    """The switch style of the AI features page: a checkbox and its On / Off word."""
    return f'<label style="display: inline-flex; align-items: center; gap: 8px; min-height: 44px; justify-content: flex-end"><input type="checkbox"{" checked" if on else ""} aria-label="{E(label)}" style="width: 18px; height: 18px; accent-color: {INK}"><span class="lb">{"On" if on else "Off"}</span></label>'

def s_ai_features():
    prov = card(f'<div>{dot("Connected", "ok")}</div><details><summary class="lb">Technical details</summary><div class="mu" style="padding-bottom: 8px">OpenAI-compatible provider. Base address, key and model come from the server settings.</div></details>', title='Provider', tone='ask')
    feats = table(['Name', 'Switch'], [[T('All AI features', 'Switching this off stops every AI feature. Suggestions already made stay in review.'), check('All AI features')]] +
                  [[T(n, d), check(n)] for n, d in FEATURES], title='Features', tone='ask', right=(1,), minw=640)
    aa = [('Auto-accept (all)', 'Switching this off stops every automatic accept. What was already added stays on its account with Undo.', True),
          ('Facts', 'Accepts suggested facts that passed the quote check and belong to an account.', True),
          ('Contact status', 'Waits for the contact-status prompt to pass its test', False),
          ('Name matches', 'Links a name only when exactly one account in the same country scores 0.6 or more.', True),
          ('MQL qualification', 'Qualifies an MQL when the lead rule passes. Undo on the account reverses it.', True)]
    auto = table(['Name', 'Switch'], [[T(n, d), check(n, on)] for n, d, on in aa], title='Auto-accept', tone='leads', right=(1,), minw=640,
                 sub='Undo rate, last 2 weeks: 4%. Pauses above 30%.')
    usage = section('Usage & limits', grid([stat('Monthly spend', '0.26 USD', 'of 50 USD', 'ask'), stat('Runs today', '0', '', 'ask'), stat('Pending review', '14,075', '', 'review'),
                       stat('Unread sources', '9,279', '20 per run', 'ask'), stat('Approval rate', '98%', 'Last 30 days', 'ask')], 5) + '<div><button class="btn">Process unread sources</button></div>')
    body = page_header('AI features', 'Turn AI features on or off and watch usage. Nothing the AI suggests counts until a person approves it.') + prov + feats + auto + usage
    out('V8_SetAIFeatures', 'Settings · AI features', 'AI features', S('AI features', body), '/settings/ai-features',
        'Provider and Features each sit in a card; the five Usage & limits numbers become KPI tiles. A new Auto-accept card (decision 23) lists Auto-accept (all), Facts, Contact status, Name matches and MQL qualification with the same On/Off checkboxes. Contact status is Off until its prompt passes the test, and the card shows the undo rate.')

def s_ai_logs():
    R = lambda st, f, src, s, fv, c, t: [dot(st, 'ok' if st == 'Succeeded' else 'running'), f, L(src, '#', False) if src else '<span class="mu">—</span>', s, fv, c, t]
    rows = [R('Succeeded', 'Researcher', '', '0', '0', '0.000 USD', '12 Nov, 12:38 UTC'), R('Succeeded', 'Researcher', '', '0', '0', '0.000 USD', '12 Nov, 12:37 UTC'),
            R('Succeeded', 'Researcher', '', '0', '0', '0.000 USD', '12 Nov, 12:23 UTC'), R('Succeeded', 'Researcher', '', '0', '0', '0.000 USD', '12 Nov, 12:22 UTC'),
            R('Running', 'Extraction', 'Drohne über Kernkraftwerk Grohnde löst Polizeieinsatz aus', '0', '0', '<span class="mu">—</span>', '12 Nov, 07:48 UTC'),
            R('Running', 'Extraction', 'drones | Últimas noticias Radio Studio 88 Cantabria', '0', '0', '<span class="mu">—</span>', '12 Nov, 07:48 UTC'),
            R('Succeeded', 'Verification', 'Azuqueca de Henares forma a su Policía en el manejo de drones con Ritrac', '0', '0', '0.000 USD', '12 Nov, 07:48 UTC'),
            R('Succeeded', 'Verification', 'Avtal med drönarföretag på Trollhättan-Vänersborgs flygplats - Trollhättans stad', '0', '0', '0.000 USD', '12 Nov, 07:48 UTC'),
            R('Succeeded', 'Verification', 'Haßberge/Rhön-Grabfeld: Drohnen könnten bald Leben retten - Neue Presse Coburg', '0', '3', '0.000 USD', '12 Nov, 07:47 UTC'),
            R('Succeeded', 'Extraction', 'Azuqueca de Henares forma a su Policía en el manejo de drones con Ritrac', '1', '0', '0.000 USD', '12 Nov, 07:47 UTC'),
            R('Succeeded', 'Verification', 'El Ayuntamiento aprueba realizar una jornada de acercamiento al mundo de los drones', '0', '0', '0.000 USD', '12 Nov, 07:47 UTC'),
            R('Succeeded', 'Extraction', 'Haßberge/Rhön-Grabfeld: Drohnen könnten bald Leben retten - Neue Presse Coburg', '3', '0', '0.000 USD', '12 Nov, 07:47 UTC'),
            R('Succeeded', 'Extraction', 'El Ayuntamiento aprueba realizar una jornada de acercamiento al mundo de los drones', '2', '2', '0.000 USD', '12 Nov, 07:47 UTC'),
            R('Succeeded', 'Verification', 'Sondergruppe Drohne (Kreisfeuerwehr) - Freiwillige Feuerwehr Walsrode', '0', '3', '0.000 USD', '12 Nov, 07:47 UTC'),
            R('Succeeded', 'Extraction', 'Avtal med drönarföretag på Trollhättan-Vänersborgs flygplats - Trollhättans stad', '12', '0', '0.000 USD', '12 Nov, 07:47 UTC'),
            R('Succeeded', 'Verification', 'La Policía Local incorpora dos nuevos drones de última generación', '0', '0', '0.000 USD', '12 Nov, 07:47 UTC'),
            R('Succeeded', 'Extraction', 'La Policía Local incorpora dos nuevos drones de última generación', '2', '0', '0.000 USD', '12 Nov, 07:46 UTC'),
            R('Succeeded', 'Verification', 'Drönare underlättar ajourhållandet av Vänersborgs kartdatabas - Adtollo', '0', '2', '0.000 USD', '12 Nov, 07:46 UTC'),
            R('Succeeded', 'Extraction', 'Sondergruppe Drohne (Kreisfeuerwehr) - Freiwillige Feuerwehr Walsrode', '2', '1', '0.000 USD', '12 Nov, 07:46 UTC'),
            R('Succeeded', 'Verification', 'Almendralejo acoge una jornada pionera en seguridad con drones', '0', '2', '0.000 USD', '12 Nov, 07:46 UTC'),
            R('Succeeded', 'Extraction', 'PZ Drohnen-Service Weinsberger Tal', '0', '0', '0.000 USD', '12 Nov, 07:46 UTC'),
            R('Succeeded', 'Extraction', 'Drönare underlättar ajourhållandet av Vänersborgs kartdatabas - Adtollo', '1', '5', '0.000 USD', '12 Nov, 07:46 UTC'),
            R('Succeeded', 'Extraction', 'Almendralejo acoge una jornada pionera en seguridad con drones', '2', '2', '0.000 USD', '12 Nov, 07:46 UTC'),
            R('Succeeded', 'Verification', 'Besuch "von oben": Erstmal Drohnen-Einsatz beim Faschingsumzug in Talheim', '0', '1', '0.000 USD', '12 Nov, 07:46 UTC')]
    flt = f'<div style="display: flex; gap: 12px; align-items: flex-end; flex-wrap: wrap">{form("Feature", sel(["All features"] + [n for n, _ in FEATURES], "220px"))}{form("Status", sel(["All statuses", "Succeeded", "Running", "Failed"], "160px"))}<button class="tb">Clear</button></div>'
    tbl = table(['Status', 'Feature', 'Source', 'Suggestions', 'Failed validation', 'Cost', 'Time'], rows, title='Logs', tone='ask', right=(3, 4, 5), foot='1–25 of 17,641', minw=900)
    body = page_header('Logs', 'Every AI run: what it read, what it suggested and what failed validation.') + flt + tbl
    out('V8_SetAILogs', 'Settings · Logs', 'Logs', S('Logs', body), '/settings/ai-logs',
        'The run log moves into a card with its paging footer. Succeeded and Running show coloured dots. Filters stay above the card.')

def s_prompts():
    P = [('Account Brief', 'v1', '1', '10 Nov 2026'), ('Contact summary', 'v1', '1', '10 Nov 2026'), ('Country summary', 'v1', '1', '10 Nov 2026'),
         ('Discovery', 'v1', '1', '1 Nov 2026'), ('Extraction', 'v1', '4', '31 Oct 2026'), ('Kundli', 'v1', '1', '4 Nov 2026'),
         ('Opening line and Why now', 'v1', '1', '10 Nov 2026'), ('Relevance scoring', 'v1', '1', '31 Oct 2026'), ('Research', 'v1', '1', '31 Oct 2026'),
         ('Researcher', 'v2', '2', '12 Nov 2026'), ('Signal summary', 'v1', '1', '10 Nov 2026'), ('Translation', 'v1', '1', '3 Nov 2026'),
         ('Verification', 'v1', '1', '3 Nov 2026'), ('Why go', 'v1', '1', '10 Nov 2026')]
    tbl = table(['Prompt', 'Live version', 'Versions', 'Date', ''], [[f'<b>{n}</b>', v, c, d, '<button class="tb">Versions</button>'] for n, v, c, d in P], title='Prompts', tone='ask', right=(2,), minw=700)
    body = page_header('Prompts', 'The instructions each AI feature uses, with versions.') + tbl
    out('V8_SetPrompts', 'Settings · Prompts', 'Prompts', S('Prompts', body), '/settings/prompts',
        'The prompt list becomes one table in a card. Live version, version count and date move from the grey line into their own columns. Each row keeps its Versions link.')

def s_skills():
    SK = [('answer-from-database', 'How to answer any question from what we already hold, with sources and how sure each fact is. Use for every question about agencies, docks, people, tenders or countries before thinking of a radar search.'),
          ('country-sweep', 'Get the picture of one country: which agencies we hold, which have drones or docks, open tenders, the rules, and what is missing. Use when asked about a country or where to start in it.'),
          ('date-a-stage', "Find the dated words for an agency's drone programme stage (pilot start, procurement, go-live, expansion, end). Use when someone asks since when, or when a stage has no date."),
          ('find-dock-evidence', "Find proof that an agency uses or is buying a drone dock (DJI Dock or another maker), with the maker, model, count and site in the page's own words. Use when asked about an agency's docks or whether it can be a lead."),
          ('find-who-leads', "Find the named people with a role in an agency's drone programme (programme lead, unit head, a chief quoted about drones), as the page spells them. Use when asked who to talk to or who the champion could be."),
          ('kundli', 'Write an account dossier (Kundli) from what we hold, every fact line cited to a saved page. Use when asked for a dossier, a full picture, or a briefing on one account.'),
          ('radar-check', 'Check whether the radar is covering an account or a country (its sources, when they last ran, what they found) and run one source now if it is behind. Use when asked if we are watching someone or why nothing new came in.')]
    acts = '<div style="display: flex; flex-direction: column; align-items: flex-start"><button class="tb">Keep as draft</button><button class="tb">Retire</button><button class="tb">Edit</button></div>'
    tbl = table(['Name', 'Status', 'Version', 'Source', 'Updated', 'Actions'], [[T(n, d), dot('Live', 'ok'), 'v1', 'Built in', '12 Nov 2026', acts] for n, d in SK], title='Skills', tone='ask', minw=860)
    f = (form('Name', inp(''), 'Lower-case words joined by hyphens, e.g. find-dock-evidence') + form('Description', inp(''), 'What the skill does and when the Researcher should use it')
         + form('Instructions', f'<textarea class="sel" style="height: 200px; padding: 10px; resize: vertical"></textarea>')
         + f'<label style="display: inline-flex; align-items: center; gap: 8px; min-height: 44px"><input type="checkbox" checked style="width: 18px; height: 18px; accent-color: {INK}">Make this version live</label><div><button class="pri">Save version</button></div>')
    add = card(f'<form style="display: flex; flex-direction: column; gap: 12px">{f}</form>', title='Add a skill', tone='ask')
    body = page_header('Skills', 'Instructions the Researcher loads for recurring tasks, with versions. It sees only live skills.') + tbl + add
    out('V8_SetSkills', 'Settings · Skills', 'Skills', S('Skills', body), '/settings/ai-skills',
        'The Skills table moves into a card and Live shows a green dot. Add a skill becomes a second card with the same fields and Save version.')

def s_monitoring():
    alerts = card('<span class="mu">No open alerts.</span>', title='Alerts', tone='review')
    off = card('<span class="mu">Every AI feature and source is on.</span>', title='Switched off', tone='settings')
    cols = ['Reviewed', 'Approved', 'Rejected', 'Approval rate', 'Top rejection reason']
    bp = table(['Prompt version'] + cols, [['Extraction, reader-v1', '4040', '3954', '86', '98%', 'Not relevant'], ['Verification, verifier-v1', '182', '182', '0', '100%', '<span class="mu">—</span>']],
               title='By prompt version', tone='ask', sub='Last 28 days', right=(1, 2, 3, 4), minw=760)
    bf = table(['Fact type'] + cols, [['Who leads', '698', '674', '24', '97%', 'Not relevant'], ['Docks', '308', '299', '9', '97%', 'Not relevant'], ['When', '357', '349', '8', '98%', 'Not relevant'],
                                      ['Money', '697', '686', '11', '98%', 'Not relevant'], ['Stage', '2162', '2128', '34', '98%', 'Not relevant']],
               title='By fact type', tone='ask', sub='Last 28 days', right=(1, 2, 3, 4), minw=760)
    bs = table(['Source'] + cols, [['No source in the catalogue (pasted or found by a feed)', '4222', '4136', '86', '98%', 'Not relevant']], title='By source', tone='markets', sub='Last 28 days', right=(1, 2, 3, 4), minw=760)
    passed = lambda d: dot(f'Automatic checks: Passed, evaluated {d}', 'ok')
    notyet = dot('Not evaluated yet', 'off')
    ts = table(['Prompt', 'Version', 'Result'], [
        ['<b>Account Brief</b>', 'account_brief-v1', passed('10 Nov 2026')], ['<b>Researcher</b>', 'chat-v2', passed('12 Nov 2026')],
        ['<b>Contact summary</b>', 'contact_summary-v1', passed('10 Nov 2026')], ['<b>Country summary</b>', 'country_summary-v1', passed('10 Nov 2026')],
        ['<b>Discovery</b>', 'discovery-v1', notyet], ['<b>Why go</b>', 'event_why_go-v1', passed('10 Nov 2026')], ['<b>Kundli</b>', 'kundli-v1', notyet],
        ['<b>Opening line and Why now</b>', 'personal_fields-v1', passed('10 Nov 2026')],
        ['<b>Extraction</b>', 'reader-v1', 'Precision 32%, Recall 57%, Quotes found 100%, Overstated stages 3, Invented dates 2 (17 pages, evaluated 2 Nov 2026)'],
        ['<b>Relevance scoring</b>', 'relevance-v1', notyet], ['<b>Research</b>', 'research-v1', notyet], ['<b>Signal summary</b>', 'signal_summary-v1', passed('10 Nov 2026')],
        ['<b>Translation</b>', 'translate-v1', notyet], ['<b>Verification</b>', 'verifier-v1', notyet]], title='Test-set score', tone='ask', minw=760)
    rate = '<p class="mu" style="margin: 0">A source or AI feature whose approval rate stays below 70% over 14 days (at least 10 reviewed) is paused automatically.</p>'
    body = page_header('Monitoring', "Approval rate of AI suggestions, alerts, and each live prompt's test-set score.") + f'<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px">{alerts}{off}</div>' + section('Approval rate, last 28 days', rate + bp + bf + bs) + ts
    out('V8_SetMonitoring', 'Settings · Monitoring', 'Monitoring', S('Monitoring', body), '/settings/ai-monitoring',
        'Alerts and Switched off become two small cards side by side. The three approval-rate tables and the test-set scores each move into a card. Passed shows a green dot, Not evaluated yet a grey dot, and the reader-v1 scores stay as plain text.')

def s_integrations():
    def crm(name, synced, rec, match, excl_opts, excl_note, hide_on, hide_note, set_by=''):
        head_r = f'<div style="display: flex; gap: 12px; align-items: center"><label style="display: inline-flex; align-items: center; gap: 8px; min-height: 44px"><input type="checkbox" checked style="width: 18px; height: 18px; accent-color: {INK}">Sync enabled</label><button class="btn">Sync now</button></div>'
        recs = kf([(a, b, '') for a, b in rec])
        mt = kf([(a, b, '') for a, b in match])
        ex = (f'<h3>Exclude from leads</h3>' + form('Companies that can never become a lead', sel(excl_opts, '380px'), excl_note)
              + f'<label style="display: inline-flex; align-items: center; gap: 8px; min-height: 44px"><input type="checkbox"{" checked" if hide_on else ""} style="width: 18px; height: 18px; accent-color: {INK}">Hide from lists</label><span class="lb" style="margin-top: -8px">{hide_note}</span>'
              + (f'<span class="lb">{set_by}</span>' if set_by else ''))
        inner = f'{synced}<h3>Synced records</h3>{recs}<h3>Matching</h3>{mt}{ex}'
        return card(inner, title=f'{name} <span class="lb" style="font-weight: 400">Read-only</span>', tone='accounts', action=head_r)
    argus = crm('Argus', f'<div class="lb">Last synced: 12 Nov 2026, 08:43 UTC</div><div>{dot("Skipped, switched off", "off")}</div><span class="lb">Changed by p3-test-approver@flytbase.com on 12 Nov 2026</span>',
                [('Customers', '1'), ('Partners', '1'), ('Prospects', '1'), ('Contacts', '1')], [('Matched', '0'), ('Needs review', '0'), ('Unmatched', '3')],
                ['Won and open deals only', 'Companies with a deal or inbound lead', 'Nothing'], 'Live customers and companies with an open deal are never leads. Everything else stays eligible.',
                False, 'Hide accounts that are in Argus from every list. Each list has a Show link.')
    ff = crm('FlytForce', '<div class="lb">Last synced: Never</div>',
             [('Customers', '111'), ('Partners', '136'), ('Prospects', '6,894'), ('Contacts', '18,604')], [('Matched', '3'), ('Needs review', '0'), ('Unmatched', '7,138')],
             ['Companies with a deal or inbound lead', 'Won and open deals only', 'Nothing'], 'Any company with a deal in any live stage, plus every inbound lead, is never a lead. Companies with no deal stay eligible.',
             True, 'Hide accounts that are in FlytForce from every list. Each list has a Show link.', 'Set by hand by p3-test-approver@flytbase.com on 12 Nov 2026')
    body = (page_header('CRM', 'Read-only sync with our CRMs: find warm introductions and keep existing customers out of leads.') + '<div><button class="tb">How CRM sync works</button></div>'
            + argus + ff + '<div style="display: flex; gap: 12px; align-items: center; flex-wrap: wrap"><button class="tb">Recalculate warm introductions</button><span class="lb">Uses the records already synced; does not call a CRM.</span></div>')
    out('V8_SetIntegrations', 'Settings · CRM', 'CRM', S('CRM', body), '/settings/integrations',
        'Argus and FlytForce each become one card with Sync enabled and Sync now in the title row. Synced records, Matching and Exclude from leads stay inside each card in today\'s order. Skipped, switched off shows a grey dot.')

def s_audit():
    code = lambda t: f'<code style="font-size: 12px; line-height: 16px; word-break: break-all; color: {MUT}">{E(t)}</code>'
    sk = lambda n: code('{"live":true,"name":"' + n + '","origin":"seed","version":1,"source_url":null}')
    who = lambda n, k: f'{n}{sub(k)}'
    rows = [['12 Nov 2026, 12:37 UTC', who('Devang Kumawat', 'Person'), 'chat_thread', 'created', 'hi', '<span class="mu">—</span>'],
            ['12 Nov 2026, 12:23 UTC', who('a teammate', 'Person'), 'chat_thread', 'created', "Run a radar news search for 'politie drone' in Belgium now.", '<span class="mu">—</span>'],
            ['12 Nov 2026, 12:23 UTC', who('a teammate', 'Person'), 'chat_thread', 'created', "Run a radar news search for 'brandweer drone' in Belgium now.", '<span class="mu">—</span>'],
            ['12 Nov 2026, 12:22 UTC', who('a teammate', 'Person'), 'chat_thread', 'created', 'Which Belgian tenders mention drones? Use only what we hold.', '<span class="mu">—</span>'],
            ['12 Nov 2026, 12:21 UTC', who('a teammate', 'Person'), 'prompt_version', 'status', 'live → retired', '<span class="mu">—</span>'],
            ['12 Nov 2026, 12:21 UTC', who('a teammate', 'Person'), 'prompt_version', 'status', 'draft → live', '<span class="mu">—</span>'],
            ['12 Nov 2026, 12:18 UTC', who('a job', 'Job'), 'agent_skill', 'version', sk('radar-check'), 'Seeded from src/modules/researcher/skills/radar-check.md'],
            ['12 Nov 2026, 12:18 UTC', who('a job', 'Job'), 'agent_skill', 'version', sk('kundli'), 'Seeded from src/modules/researcher/skills/kundli.md'],
            ['12 Nov 2026, 12:18 UTC', who('a job', 'Job'), 'agent_skill', 'version', sk('find-who-leads'), 'Seeded from src/modules/researcher/skills/find-who-leads.md'],
            ['12 Nov 2026, 12:18 UTC', who('a job', 'Job'), 'agent_skill', 'version', sk('find-dock-evidence'), 'Seeded from src/modules/researcher/skills/find-dock-evidence.md'],
            ['12 Nov 2026, 12:18 UTC', who('a job', 'Job'), 'agent_skill', 'version', sk('date-a-stage'), 'Seeded from src/modules/researcher/skills/date-a-stage.md']]
    rows = [[f'<span style="white-space: nowrap">{r[0][:11]}</span>{sub(r[0][13:])}', r[1], r[2], r[3], f'<div style="max-width: 260px">{r[4]}</div>', f'<div class="lb" style="max-width: 240px; word-break: break-word">{r[5]}</div>'] for r in rows]
    flt = f'<div style="display: flex; gap: 12px; align-items: flex-end; flex-wrap: wrap">{form("Record type", sel(["All", "chat_thread", "prompt_version", "agent_skill"], "180px"))}{form("Changed by", sel(["All", "Person", "Job", "AI"], "120px"))}<button class="tb">Clear</button></div>'
    tbl = table(['When', 'Who', 'Record', 'Field', 'Change', 'Reason'], rows, title='Audit log', tone='settings', minw=900, foot='Newest first')
    body = page_header('Audit log', 'Every change: who or what made it (a person, a job, the AI), what changed and why. Approvers and admins only.') + flt + tbl
    out('V8_SetAudit', 'Settings · Audit log', 'Audit log', S('Audit log', body), '/settings/audit',
        'The audit table moves into a card. The Change column gets more room so long values wrap less, and raw values show in a small code font. Filters stay above the card.')

# ---------- Jobs (redesign: one card per worker, radar lane and AI step) ----------
JOB_GROUPS = [
    ('Collect', 'markets', [
        ('News', 'running', 'Google News per account, on the radar schedule.', 'Google News, per account', 'Saved pages', 'Daily for Tier 1–2, leads and Verified DJI docks', '17 Nov, 14:20 UTC', '1,940 in, 1,208 out, 0.00 USD', True),
        ('Web search', 'ok', 'Firecrawl web search per account, and the JavaScript-page fallback.', 'Firecrawl, per account', 'Saved pages', 'Daily, weekly or every 14 days by tier', '17 Nov, 13:05 UTC', '1,120 in, 642 out, 9.60 USD', True),
        ('Country sources', 'ok', "Each country's source map: agency sites, newsrooms and official pages.", 'Country source maps', 'Saved pages', 'Daily', '17 Nov, 06:40 UTC', '880 in, 412 out, 2.10 USD', True),
        ('Registers', 'failed', 'Tender and waiver registers, TED and national.', 'TED (EU), Find a Tender', 'Saved notices', 'Daily', '17 Nov, 06:10 UTC, TED timeout', '214 in, 96 out, 0.00 USD', True),
        ('Upkeep', 'ok', 'Retries unreadable pages and re-checks records older than 12 months.', 'Processing errors, stale records', 'Saved pages', 'Daily', '17 Nov, 05:00 UTC', '126 in, 38 out, 0.40 USD', True),
        ('CRM sync', 'ok', 'Argus, read-only, nightly. Finds warm introductions and existing customers.', 'Argus CRM, read-only', 'Warm introductions', 'Nightly', '17 Nov, 02:00 UTC', '4 in, 0 out, 0.00 USD', True)]),
    ('Read', 'ask', [
        ('Page reader', 'running', 'Reads one saved page and suggests facts with quotes.', 'Saved pages', 'AI suggestions', 'Every new page', '17 Nov, 14:22 UTC', '2,236 in, 8,410 out, 0.21 USD', True),
        ('Second reviewer', 'ok', 'Checks each suggestion against its page.', 'AI suggestions', 'Flags on doubtful suggestions', 'Every suggestion', '17 Nov, 14:21 UTC', '8,410 in, 312 out, 0.05 USD', True),
        ('Translate', 'off', 'Translates sources into English for reading.', 'Saved pages', 'English text', 'Every new page', '12 Nov, 07:40 UTC', '0 in, 0 out, 0.00 USD', False)]),
    ('Accept', 'leads', [
        ('Auto-accept', 'ok', 'Accepts suggestions that passed the quote check and qualifies MQLs. Every batch can be undone on its account.', 'AI suggestions', 'Accepted facts, MQLs', 'After each read', '17 Nov, 14:15 UTC', '6,980 in, 4,215 out, 0.00 USD', True),
        ('Detect changes', 'ok', 'Records changes of tier, stage, DJI dock evidence and Priority, and writes signals.', 'Accepted facts', 'Signals, Priority', 'Nightly', '17 Nov, 01:30 UTC', '4,215 in, 61 out, 0.00 USD', True)]),
    ('Index and write', 'accounts', [
        ('AI texts', 'ok', 'Rebuilds Account Brief, signal, contact, country and event texts whose accepted facts changed.', 'Accepted facts', 'Account Briefs and summaries', 'When accepted facts change', '17 Nov, 14:00 UTC', '214 in, 214 out, 0.08 USD', True),
        ('Search index', 'ok', 'Indexes pages, facts, accounts, people, events and tenders for the Researcher.', 'Saved pages, accepted facts', 'Search index', 'Every 10 minutes', '17 Nov, 14:10 UTC', '2,604 in, 9,870 out, 0.00 USD', True),
        ('Read model', 'running', 'Rebuilds Signals, the account timeline and review counts when something changed.', 'Every change', 'Signals, timeline, counts', 'Every 20 s', '17 Nov, 14:22 UTC', '30,240 in, 30,240 out, 0.00 USD', True)]),
    ('On request', 'signals', [
        ('Research and Kundli', 'ok', 'Researches one account and writes the dossier, on click.', 'Web search, saved pages', 'Kundli, AI suggestions', 'On click', '16 Nov, 11:42 UTC', '3 in, 41 out, 1.90 USD', True),
        ('Discovery', 'ok', 'Finds new accounts in a region.', 'Web search', 'New agencies for Match review', 'By hand', '14 Nov, 09:15 UTC', '1 in, 22 out, 0.60 USD', True),
        ('Researcher chat', 'ok', 'Answers from the database. Radar searches and changes wait for approval.', 'Search index', 'Answers, approval cards', 'When asked', '17 Nov, 12:38 UTC', '58 in, 58 out, 0.00 USD', True)]),
]
STATE_WORD = {'running': 'Running', 'ok': 'Idle', 'failed': 'Failed', 'off': 'Off'}

def job_card(tone, name, state, desc, reads, produces, schedule, last, week, on):
    head = f'<div style="display: flex; justify-content: space-between; align-items: center; gap: 8px"><h3 style="display: inline-flex; align-items: center; gap: 8px">{icon_tile(tone)}{name}</h3><span class="lb" style="color: {INK}">{dot(STATE_WORD[state], state)}</span></div>'
    rows = kv([('Reads', reads), ('Produces', produces), ('Schedule', schedule), ('Last run', last), ('7 days', week)])
    sw = f'<div style="margin-top: auto; border-top: 1px solid {LINE}; padding-top: 4px">{toggle(name, on)}</div>'
    return f'<section class="card" style="gap: 10px; height: 100%">{head}<p class="lb" style="margin: 0; min-height: 36px">{desc}</p>{rows}{sw}</section>'

def jobs_body(compact=False):
    tiles = grid([stat('Pages saved today', '312', 'News, web search, country sources, registers', 'markets'), stat('Pages read', '298', 'By the page reader', 'ask'),
                  stat('AI suggestions', '1,146', 'From the pages read', 'ask'), stat('Added automatically', '604', 'Pending Keep or Undo', 'leads'),
                  stat('New MQLs', '2', 'Qualified automatically', 'leads')], 2 if compact else 5)
    groups = ''
    for g, tone, jobs in (JOB_GROUPS[:1] if compact else JOB_GROUPS):
        cards = ''.join(f'<div style="min-width: 0">{job_card(tone, *j)}</div>' for j in jobs)
        groups += f'<section style="display: flex; flex-direction: column; gap: 12px"><h2>{g}</h2><div style="display: grid; grid-template-columns: repeat({2 if compact else 3}, minmax(0, 1fr)); gap: 16px; align-items: stretch">{cards}</div></section>'
    runs = table(['Job', 'Started', 'Took', 'In', 'Out', 'State'], [
        ['<b>Page reader</b>', '17 Nov, 14:22 UTC', '—', '14', '—', dot('Running', 'running')],
        ['<b>Read model</b>', '17 Nov, 14:22 UTC', '2 s', '6', '6', dot('Succeeded', 'ok')],
        ['<b>News</b>', '17 Nov, 14:20 UTC', '—', '86', '—', dot('Running', 'running')],
        ['<b>Auto-accept</b>', '17 Nov, 14:15 UTC', '41 s', '212', '131', dot('Succeeded', 'ok')],
        ['<b>Search index</b>', '17 Nov, 14:10 UTC', '1 min 12 s', '96', '388', dot('Succeeded', 'ok')],
        ['<b>Web search</b>', '17 Nov, 13:05 UTC', '6 min 40 s', '164', '92', dot('Succeeded', 'ok')],
        ['<b>Researcher chat</b>', '17 Nov, 12:38 UTC', '18 s', '1', '1', dot('Succeeded', 'ok')],
        ['<b>Country sources</b>', '17 Nov, 06:40 UTC', '22 min', '128', '61', dot('Succeeded', 'ok')],
        ['<b>Registers</b>', '17 Nov, 06:10 UTC', '2 min', '0', '0', dot('Failed', 'failed')],
        ['<b>Upkeep</b>', '17 Nov, 05:00 UTC', '4 min 30 s', '18', '5', dot('Succeeded', 'ok')]],
        title='Recent runs', tone='settings', right=(3, 4), foot='Newest first', minw=720)
    return page_header('Jobs', 'Every worker, radar lane and AI step. 16 of 17 on.', '<button class="btn">Switch all AI off</button>') + tiles + groups + ('' if compact else runs)

def s_jobs():
    out('V8_Jobs', 'Settings · Jobs', 'Jobs', S('Jobs', jobs_body()), '/settings/jobs',
        'Redesigned as one view of every worker, radar lane and AI step. Five KPI tiles show today\'s pages saved, pages read, AI suggestions, items added automatically and new MQLs. Each job is an equal card under Collect, Read, Accept, Index and write, and On request, with its state, what it reads and produces, schedule, last run, 7-day totals and its switch. A Recent runs table closes the page.')

def s_jobs_runs():
    runs = table(['Started', 'Took', 'Out', 'State'], [
        ['17 Nov, 06:10 UTC', '2 min', '0', dot('Failed', 'failed')], ['16 Nov, 06:10 UTC', '3 min 10 s', '14', dot('Succeeded', 'ok')],
        ['15 Nov, 06:10 UTC', '2 min 50 s', '12', dot('Succeeded', 'ok')], ['14 Nov, 06:10 UTC', '3 min 05 s', '19', dot('Succeeded', 'ok')],
        ['13 Nov, 06:10 UTC', '2 min 40 s', '9', dot('Succeeded', 'ok')]], title='Last runs', tone='markets', right=(2,), minw=340)
    err = f'<div style="border: 1px solid {LINE}; border-left: 3px solid {DANGER}; border-radius: 10px; padding: 12px 14px; background: #FFFFFF; display: flex; flex-direction: column; gap: 4px"><b>Error</b><span>TED (EU): the request timed out at 06:10 UTC.</span><span class="lb">Tried 3 times with backoff. Find a Tender was not reached in this run.</span></div>'
    dr = drawer('Job', 'Registers', 'Failed: TED timeout 06:10', False,
                [('Reads', 'TED (EU), Find a Tender'), ('Produces', 'Saved notices'), ('Schedule', 'Daily'), ('Last run', '17 Nov, 06:10 UTC'), ('7 days', '214 in, 96 out, 0.00 USD'), ('Switch', 'On')],
                '<button class="btn">Run now</button>', 'V8_SetDataSources', extra=err + runs)
    out('V8_SetJobsRuns', 'Settings · Jobs, Registers runs', 'Jobs', S('Jobs', jobs_body(compact=True)), '/settings/jobs',
        'The Jobs page with a side panel open on Registers (the page behind is cut to the Collect cards). The panel shows what the job reads and produces, the TED timeout error, and its last runs in a small table, with Run now.', drawer_html=dr)

def s_rules():
    R = [('ai_budget', ['v4', 'v3', 'v2', 'v1']), ('confidence', ['v1']), ('country_priority', ['v1']), ('freshness', ['v1']), ('keywords', ['v1']), ('operator_classes', ['v1']),
         ('priority', ['v1']), ('radar', ['v2', 'v1']), ('recheck', ['v1']), ('score_weights', ['v2', 'v1']), ('search', ['v1']), ('signal_priority', ['v1']),
         ('source_tiers', ['v1']), ('stage_ladder', ['v1']), ('tier_cutoffs', ['v1']), ('warm_path_weights', ['v1'])]
    rows = []
    for n, vs in R:
        for i, v in enumerate(vs):
            rows.append([f'<b>{n}</b>' if i == 0 else '', v, dot('Live', 'ok') if i == 0 else '<span class="mu">—</span>'])
    tbl = table(['Rule', 'Version', 'Status'], rows, title='Rule versions', tone='settings', minw=560)
    body = page_header('Rule versions', 'Every threshold the rules use, with its versions. A change closes the current version and opens a new one.') + tbl
    out('V8_SetRules', 'Settings · Rule versions', 'Rule versions', S('Rule versions', body), '/settings/rules',
        'The rule list becomes one table in a card: rule, version, status. Live versions show a green dot; older versions sit under their rule.')

def s_compliance():
    st = card(f'<div>{dot("GDPR legal sign-off for EU and EEA contacts: Not recorded.", "off")}</div>', title='GDPR sign-off', tone='outreach')
    f = (form('Signed by', inp(''), 'The lawyer or officer who gave the sign-off.') + form('Signed on', '<input type="date" class="sel" style="width: 100%">')
         + form('Document', '<textarea class="sel" style="height: 96px; padding: 10px; resize: vertical"></textarea>', 'A link to the signed document, or where it is kept.') + '<div><button class="pri">Record GDPR sign-off</button></div>')
    rec = card(f'<form style="display: flex; flex-direction: column; gap: 12px">{f}</form>', title='Record GDPR sign-off', tone='outreach')
    body = (page_header('GDPR sign-off', 'GDPR legal sign-off for EU and EEA contacts.') + '<p style="margin: 0">No campaign may send to contacts at agencies in the EU or EEA until GDPR legal sign-off is recorded here. Sending itself stays off while lemlist is not connected.</p>' + st + rec)
    out('V8_SetCompliance', 'Settings · GDPR sign-off', 'GDPR sign-off', S('GDPR sign-off', body), '/settings/compliance',
        'The sign-off status sits in a card with a grey Not recorded dot. The Record GDPR sign-off form becomes a second card with the same fields and button.')

def s_other_pages():
    P = [('Inbox', 'Accounts with AI suggestions pending review (before V7).'), ('To do', 'Read new pages, match names, check facts, page by page.'),
         ('Champions', 'Every candidate and champion (before Contacts).'), ('Briefs', 'Champion briefs by status.'), ('Tenders', 'Tender notices with Bid/No-Bid and win/loss.'),
         ('Waivers', 'Flight waivers issued to public-safety operators.'), ('Saved pages', 'Every saved page, newest first.'), ('Imports', 'CSV imports of agencies and research rows.'),
         ('Reports', 'Weekly output, claim quality, AI and collectors.'), ('Blocked', 'Everything blocked (Block or Never).'), ('Research', 'Feeds, watches, runs and Ask plans.'),
         ('Researcher', 'The Researcher chat with its conversations.'), ('Communities', 'Communities where champions, leads and customers are members (before V7).')]
    tbl = table(['Page', 'What it holds'], [[L(n, '#', False), d] for n, d in P], title='Other pages', tone='settings', minw=560)
    out('V8_SetOtherPages', 'Settings · Other pages', 'Other pages', S('Other pages', tbl), '/settings/other-pages',
        'The list of hidden pages moves into one card titled Other pages. Page names stay links.')

# ---------- run ----------
SCREENS = [s_settings, s_profile, s_members, s_sources, s_add_source, s_imports, s_data_sources, s_scoring, s_rank_lists, s_ladders, s_registers_page,
           s_ai, s_ai_features, s_ai_logs, s_prompts, s_skills, s_monitoring, s_integrations, s_audit, s_jobs, s_jobs_runs, s_rules, s_compliance, s_other_pages]
if __name__ == '__main__':
    for f in SCREENS:
        f()
    json.dump(MANIFEST, open(os.path.join(HERE, 'manifest_c.json'), 'w'), indent=1, ensure_ascii=False)
    print(len(MANIFEST), 'boards:', ' '.join(m['file'] for m in MANIFEST))
