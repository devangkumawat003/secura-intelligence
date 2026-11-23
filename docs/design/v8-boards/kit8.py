# V8 kit: the V7 kit (kit7.py) brought to today's app look plus the owner's colour pass (17 Nov 2026).
# Same templates and words as V7. Changes:
#   - card UI frame: grey canvas + sidebar with coloured icons, one rounded content panel
#   - one colour per object (TONES), on icon tiles, KPI numbers, charts, tags
#   - EVERY table sits in a defined container: table() always returns a flush card. Never print a bare <table>.
#   - evidence / freshness words carry a coloured dot (dot())
# Type scale: 40 / 20 / 15 / 13 (+ 11 for the AI mark). Controls >= 44px. Sentence case. No invented labels.
import html as _h
E = _h.escape

# ---- tokens (copied from src/shared/kit/tokens.css) ----
INK = '#1A1D21'; MUT = '#5E646E'; FAINT = '#B9BCC2'; LINE = '#E6E6E3'; FILL = '#F1F1EE'; GROUND = '#FBFBFA'; CANVAS = '#ECECEA'
ACT = '#B45309'; AIC = '#3B5BA9'; BRAND = '#1E3A5F'; BRAND2 = '#2F5B8F'
OK = '#1F6F43'; OKS = '#E3F3E8'; WARN_INK = '#8A3B0C'; WARNS = '#FBE3D3'; DANGER = '#B42318'; DANGERS = '#FBE4E2'
TONES = {  # object -> (ink, soft)
    'dashboard': ('#1E3A5F', '#E4EAF2'), 'signals': ('#BE185D', '#FCE7F0'), 'ask': ('#3B5BA9', '#E5EAF6'),
    'leads': ('#047857', '#D9F2E6'), 'accounts': ('#1D4ED8', '#E1E9FD'), 'contacts': ('#0F766E', '#D8F1EE'),
    'events': ('#6D28D9', '#EDE5FC'), 'markets': ('#4D7C0F', '#E8F3D6'), 'outreach': ('#A21CAF', '#F7E3F9'),
    'review': ('#8A3B0C', '#FBE3D3'), 'settings': ('#475569', '#E8EBF0'),
}
DOTS = {'verified': '#047857', 'fresh': '#047857', 'likely': '#1D4ED8', 'weak': '#8A9098', 'ageing': '#A16207',
        'stale': '#B42318', 'disagree': '#B42318', 'ok': '#047857', 'failed': '#B42318', 'off': '#8A9098', 'running': '#1D4ED8'}
SEQ = ['#1E3A8A', '#2F5BD3', '#6B8FE8', '#A9C0F3', '#DCE6FB']  # ordered series, the map

ICONS = {
    'dashboard': '<circle cx="7" cy="7" r="3"></circle><circle cx="17" cy="7" r="3"></circle><circle cx="7" cy="17" r="3"></circle><circle cx="17" cy="17" r="3"></circle>',
    'signals': '<path d="M3 12h4l3-7 4 14 3-7h4"></path>',
    'ask': '<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"></path><path d="M18 15l.8 2.2L21 18l-2.2.8L18 21l-.8-2.2L15 18l2.2-.8z"></path>',
    'leads': '<circle cx="12" cy="12" r="8"></circle><circle cx="12" cy="12" r="4"></circle><circle cx="12" cy="12" r="0.5"></circle>',
    'accounts': '<rect x="4" y="3" width="16" height="18" rx="2"></rect><path d="M9 7h1M14 7h1M9 11h1M14 11h1M10 21v-4h4v4"></path>',
    'contacts': '<circle cx="12" cy="8" r="3.5"></circle><path d="M5 20c.8-3.5 3.6-5.5 7-5.5s6.2 2 7 5.5"></path>',
    'events': '<rect x="3.5" y="5" width="17" height="15" rx="2"></rect><path d="M3.5 10h17M8 3v4M16 3v4"></path>',
    'markets': '<circle cx="12" cy="12" r="8.5"></circle><path d="M3.5 12h17M12 3.5c2.5 2.6 3.5 5.4 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.4-3.5-8.5s1-5.9 3.5-8.5z"></path>',
    'outreach': '<rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="M3.5 6.5L12 13l8.5-6.5"></path>',
    'review': '<path d="M4 13l3.5 3.5L14 10"></path><path d="M4 6h16M15 13h5M15 18h5"></path>',
    'settings': '<circle cx="12" cy="12" r="3"></circle><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"></path>',
}

# ---- the sitemap: the only source of the sidebar ----
SIDEBAR = [
    ('Work', [('Dashboard', 'dashboard', 'V8_Dashboard', None), ('Signals', 'signals', 'V8_Signals', None), ('Ask', 'ask', 'V8_Ask', None)]),
    ('CRM', [('Leads', 'leads', 'V8_Leads', None), ('Accounts', 'accounts', 'V8_Accounts', None), ('Contacts', 'contacts', 'V8_Contacts', None), ('Events', 'events', 'V8_Events', None)]),
    ('Market', [('Markets', 'markets', 'V8_Markets', None)]),
    ('Enablement', [('Outreach', 'outreach', 'V8_Campaigns', None)]),
]
FOOTER = [('Review queue', 'review', 'V8_Review', '4,324'), ('Settings', 'settings', 'V8_Settings', None)]
OUTREACH_SUB = [('Campaigns', 'V8_Campaigns'), ('Playbooks', 'V8_Playbooks'), ('Resources', 'V8_Resources')]

CSS = f'''body{{margin:0;background:{CANVAS}}}
a{{color:{INK};text-decoration-color:{FAINT};text-underline-offset:3px}}a:hover{{text-decoration-color:{INK}}}
.lb{{font-size:13px;line-height:18px;color:{MUT}}}
.mu{{color:{MUT}}}
.n{{font-variant-numeric:tabular-nums}}
.tcard th{{padding:12px 16px 12px 0;background:{GROUND};border-top:1px solid {LINE};border-bottom:1px solid {LINE};font-size:13px;line-height:18px;font-weight:500;color:{MUT};text-align:left;white-space:nowrap}}
.tcard td{{padding:14px 16px 14px 0;border-bottom:1px solid {LINE};vertical-align:top;font-variant-numeric:tabular-nums}}
.tcard th:first-child,.tcard td:first-child{{padding-left:24px}}
.tcard th:last-child,.tcard td:last-child{{padding-right:24px}}
.tcard tr:last-child td{{border-bottom:0}}
.btn{{display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border-radius:10px;border:1px solid {LINE};background:#FFFFFF;color:{INK};font-size:15px;font-weight:500;white-space:nowrap;font-family:inherit;text-decoration:none;box-sizing:border-box;box-shadow:0 1px 2px rgba(26,29,33,.06),0 2px 6px rgba(26,29,33,.06)}}
.pri{{display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border-radius:10px;border:0;background:{ACT};color:#FFFFFF;font-size:15px;font-weight:600;white-space:nowrap;font-family:inherit;text-decoration:none}}
.tb{{display:inline-flex;align-items:center;min-height:44px;border:0;background:none;padding:0;font-size:15px;color:{INK};text-decoration:underline;text-decoration-color:{FAINT};text-underline-offset:3px;font-family:inherit;cursor:pointer;white-space:nowrap}}
.qvs{{display:inline-flex;flex-wrap:wrap;gap:2px;padding:3px;border-radius:12px;background:{FILL}}}
.qv{{display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border-radius:10px;border:0;font-size:15px;font-family:inherit;background:transparent;color:{INK};text-decoration:none;white-space:nowrap;font-variant-numeric:tabular-nums}}
.qv.on{{background:#FFFFFF;font-weight:600;box-shadow:0 1px 2px rgba(26,29,33,.06),0 2px 6px rgba(26,29,33,.06)}}
.sel{{min-height:44px;border:1px solid {LINE};border-radius:10px;background:#FFFFFF;font-family:inherit;font-size:15px;color:{INK};padding:0 10px;box-sizing:border-box}}
.tag{{font-size:13px;line-height:18px;font-weight:500;color:{INK};background:{FILL};border-radius:4px;padding:1px 6px;white-space:nowrap}}
.prio{{display:inline-flex;align-items:center;gap:6px;font-size:13px;line-height:18px;font-weight:600;color:{ACT};white-space:nowrap}}
.prio:before{{content:"";width:8px;height:8px;border-radius:50%;background:{ACT};display:inline-block}}
.ai{{font-size:11px;font-weight:600;color:{AIC};margin-right:6px}}
.help{{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;margin:-14px -12px -14px -8px;border:0;background:none;cursor:pointer;vertical-align:middle}}
.help span{{width:18px;height:18px;border-radius:50%;border:1px solid {FAINT};font-size:13px;line-height:16px;text-align:center;color:{MUT}}}
.cb{{display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;margin:-14px 0 -14px -14px}}
.cb input{{width:16px;height:16px;accent-color:{BRAND}}}
.nav a{{display:flex;align-items:center;gap:12px;min-height:44px;padding:0 12px;border-radius:12px;text-decoration:none;font-size:15px;font-weight:500;color:{MUT}}}
.nav a.on{{background:#FFFFFF;color:{INK};font-weight:600;box-shadow:0 1px 2px rgba(26,29,33,.06),0 2px 6px rgba(26,29,33,.06)}}
.nav .sub a{{min-height:40px;font-weight:400}}
.tabl{{display:inline-flex !important;flex-wrap:wrap;gap:2px;padding:3px;border-radius:12px;background:{FILL};align-self:flex-start;max-width:100%;box-sizing:border-box}}
.tabl a{{display:inline-flex;align-items:center;min-height:44px;padding:0 16px;border-radius:10px;text-decoration:none;font-size:15px;color:{INK};white-space:nowrap}}
.tabl a.on{{background:#FFFFFF;font-weight:600;box-shadow:0 1px 2px rgba(26,29,33,.06),0 2px 6px rgba(26,29,33,.06)}}
.card{{background:#FFFFFF;border:1px solid {LINE};border-radius:14px;box-shadow:0 1px 2px rgba(26,29,33,.04),0 2px 8px rgba(26,29,33,.04);padding:16px 24px;display:flex;flex-direction:column;gap:12px;min-width:0;box-sizing:border-box}}
.card.flush{{padding:0;gap:0;overflow:hidden}}
.badge{{display:inline-flex;align-items:center;justify-content:center;min-width:20px;height:20px;padding:0 6px;border-radius:7px;font-size:12px;font-weight:600;font-variant-numeric:tabular-nums}}
details summary{{cursor:pointer;min-height:44px;display:flex;align-items:center;font-size:15px}}
h1{{margin:0;font-size:40px;line-height:44px;font-weight:600;letter-spacing:-0.02em}}
h2{{margin:0;font-size:20px;line-height:28px;font-weight:600}}
h3{{margin:0;font-size:15px;line-height:22px;font-weight:600}}
ul,ol{{margin:0;padding-left:20px;display:flex;flex-direction:column;gap:6px}}
'''

# ---- marks ----
def AI(): return '<span class="ai">AI</span>'
def help_(tip): return f'<button class="help" aria-label="{E(tip)}" title="{E(tip)}"><span>?</span></button>'
def icon(name, size=16): return f'<svg width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICONS[name]}</svg>'
def icon_tile(tone):
    ink, soft = TONES[tone]
    return f'<span aria-hidden="true" style="display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; border-radius: 8px; background: {soft}; color: {ink}; flex: 0 0 auto">{icon(tone)}</span>'
def tag(text, tone=None):
    if not tone: return f'<span class="tag">{text}</span>'
    ink, soft = TONES[tone]
    return f'<span class="tag" style="background: {soft}; color: {ink}">{text}</span>'
def dot(text, kind):
    """Evidence / freshness / job state word with a coloured dot. kind: verified likely weak disagree fresh ageing stale ok failed off running."""
    return f'<span style="display: inline-flex; align-items: center; gap: 8px"><span aria-hidden="true" style="width: 9px; height: 9px; border-radius: 50%; background: {DOTS[kind]}; flex: 0 0 auto"></span>{text}</span>'
def prio(text='Priority'): return f'<span class="prio">{text}</span>'
def badge(v, tone='warn'):
    bg, fg = {'warn': (WARNS, WARN_INK), 'ok': (OKS, OK), 'neutral': (FILL, INK)}[tone]
    return f'<span class="badge" style="background: {bg}; color: {fg}">{v}</span>'

# ---- frame ----
def sidebar(active, sub_active=None):
    def link(n, ic, f, count):
        on = n == active
        c = f'<span style="margin-left: auto">{badge(count)}</span>' if count else ''
        return f'<a{" class=\"on\"" if on else ""} href="{f}.dc.html"><span style="color: {TONES[ic][0]}; display: inline-flex">{icon(ic, 20)}</span><span>{n}</span>{c}</a>'
    groups = ''
    for g, items in SIDEBAR:
        links = ''
        for n, ic, f, cnt in items:
            links += link(n, ic, f, cnt)
            if n == 'Outreach' and active == 'Outreach':
                subs = ''.join(f'<a{" class=\"on\"" if s == sub_active else ""} href="{sf}.dc.html">{s}</a>' for s, sf in OUTREACH_SUB)
                links += f'<div class="sub" style="display: flex; flex-direction: column; gap: 2px; margin: 2px 0 4px 21px; padding-left: 16px; border-left: 1.5px solid {LINE}">{subs}</div>'
        groups += f'<div style="display: flex; flex-direction: column; gap: 2px"><span class="lb" style="padding: 0 12px 4px">{g}</span>{links}</div>'
    foot = ''.join(link(n, ic, f, cnt) for n, ic, f, cnt in FOOTER)
    mark = f'<span aria-hidden="true" style="width: 32px; height: 32px; border-radius: 10px; background: linear-gradient(145deg, {BRAND2}, {BRAND}); display: inline-flex; align-items: center; justify-content: center; color: #FFFFFF; font-size: 20px; font-weight: 500">+</span>'
    return f'''<aside aria-label="Main navigation" class="nav" style="flex: 0 0 248px; max-width: 100%; box-sizing: border-box; background: {CANVAS}; padding: 24px 12px 16px; display: flex; flex-direction: column; gap: 24px">
<div style="display: flex; align-items: center; gap: 8px; padding: 0 12px; font-weight: 600">{mark}<span>Secura Marketing Intelligence</span></div>
<button style="display: flex; flex-direction: column; align-items: flex-start; min-height: 44px; padding: 4px 12px; border: 1px solid {LINE}; border-radius: 12px; background: #FFFFFF; font-family: inherit; color: {INK}; text-align: left; box-shadow: 0 1px 2px rgba(26,29,33,.06)"><span class="lb">Showing</span><span style="font-size: 15px">All countries</span></button>
{groups}
<div style="margin-top: auto; display: flex; flex-direction: column; gap: 2px">{foot}</div>
</aside>'''

def topbar(crumbs):
    c = ' <span class="mu">/</span> '.join((f'<a href="{f}.dc.html" class="mu" style="text-decoration: none">{E(n)}</a>' if f else E(n)) for n, f in crumbs)
    return f'''<div style="min-height: 64px; border-bottom: 1px solid {LINE}; display: flex; align-items: center; gap: 12px; padding: 8px 32px; box-sizing: border-box; flex-wrap: wrap">
<nav aria-label="Breadcrumb" style="font-size: 15px; flex: 1 1 auto; min-width: 0">{c}</nav>
<a href="V8_Ask.dc.html" style="flex: 0 1 330px; min-width: 0; min-height: 44px; border: 1px solid {LINE}; border-radius: 10px; padding: 0 12px; font-size: 15px; background: #FFFFFF; color: {MUT}; display: flex; align-items: center; gap: 8px; text-decoration: none"><span class="ai" style="margin: 0">AI</span>Ask about any account or contact</a>
<a class="btn" href="V8_AddPage.dc.html">Add page</a>
<button class="btn" aria-label="Notifications, 16 new" style="gap: 8px"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" style="fill: none; stroke: {INK}; stroke-width: 1.5"><path d="M4 7a4 4 0 0 1 8 0v3l1.5 2h-11L4 10z"></path><path d="M6.5 13.5a1.5 1.5 0 0 0 3 0"></path></svg>{badge(16)}</button>
<a class="btn" href="V8_Ask.dc.html">Researcher</a>
</div>'''

def screen(title, active, crumbs, content, h, drawer=None, sub_active=None):
    """A whole app screen at 1440 wide. h = the board height (the content's height at 1440)."""
    main = f'<div style="width: 100%; max-width: 1280px; margin: 0 auto; padding: 32px 32px 48px; box-sizing: border-box; display: flex; flex-direction: column; gap: 32px">{content}</div>'
    if drawer:
        main = f'<div style="display: flex; align-items: stretch; flex-wrap: wrap"><div style="flex: 1 1 560px; min-width: 0; opacity: 0.55">{main}</div>{drawer}</div>'
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{E(title)}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Public+Sans:wght@400;500;600&amp;display=swap">
<style>
{CSS}</style>
</helmet>
<div style="font-family: 'Public Sans', system-ui, sans-serif; color: {INK}; background: {CANVAS}; min-height: {h}px; display: flex; flex-wrap: wrap; align-items: stretch; font-size: 15px; line-height: 22px">
{sidebar(active, sub_active)}
<div style="flex: 999 1 640px; min-width: 0; display: flex; flex-direction: column; margin: 8px 8px 8px 0; background: {GROUND}; border-radius: 20px; box-shadow: 0 1px 3px rgba(26,29,33,.05)">
{topbar(crumbs)}
{main}
</div>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":1440,"height":{h}}}}}'>
class Component extends DCLogic {{
  renderVals() {{ return {{}}; }}
}}
</script>
</body>
</html>
'''

# ---- building blocks ----
def page_header(title, summary, actions=''):
    return f'<header style="display: flex; justify-content: space-between; align-items: flex-end; gap: 24px; flex-wrap: wrap"><div style="display: flex; flex-direction: column; gap: 6px; max-width: 760px"><h1>{title}</h1><p style="margin: 0" class="mu">{summary}</p></div><div style="display: flex; gap: 12px; align-items: center; flex-wrap: wrap">{actions}</div></header>'

def views(items, active=0):
    """Quick views as a segmented control. items: names, or (name, count)."""
    v = ''
    for i, it in enumerate(items):
        n, c = (it if isinstance(it, tuple) else (it, None))
        cnt = f'<span class="mu" style="margin-left: 6px">{c}</span>' if c is not None else ''
        v += f'<a href="#" class="qv{" on" if i == active else ""}">{E(n)}{cnt}</a>'
    return f'<div role="group" aria-label="Quick views" class="qvs">{v}</div>'

def filters(labels, search='Name or town'):
    f = ''.join(f'<label style="display: flex; flex-direction: column; gap: 4px"><span class="lb">{l}</span><select class="sel"><option>All</option></select></label>' for l in labels)
    s = f'<label style="display: flex; flex-direction: column; gap: 4px"><span class="lb">Search</span><input class="sel" placeholder="{search}" style="width: 220px"></label>' if search else ''
    return f'<div style="display: flex; gap: 12px; flex-wrap: wrap; align-items: flex-end">{f}{s}<button class="tb">Clear</button></div>'

def card(inner, title=None, tone=None, action='', flush=False, sub=''):
    """A white card. tone = object colour for its icon tile (and its charts). One level only: never a card in a card."""
    head = ''
    if title or action:
        t = f'<h2 style="display: inline-flex; align-items: center; gap: 8px; margin: 0; font-size: 15px; line-height: 22px; font-weight: 600">{icon_tile(tone) if tone else ""}{title or ""}{f"<span class=\"lb\" style=\"font-weight: 400\">{sub}</span>" if sub else ""}</h2>'
        head = f'<div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap{"; padding: 16px 24px" if flush else ""}">{t}{action}</div>'
    return f'<section class="card{" flush" if flush else ""}">{head}{inner}</section>'

def table(cols, rows, title=None, tone=None, action='', sub='', select=False, minw=760, foot='', howto='', right=()):
    """EVERY table is in a defined container: a flush card with a title row, a tinted header row, a footer.
    right = indexes of numeric columns to right-align."""
    al = lambda i: ' style="text-align: right"' if i in right else ''
    th = (f'<th style="width: 28px"><label class="cb"><input type="checkbox" aria-label="Select all"></label></th>' if select else '') + ''.join(f'<th{al(i)}>{c}</th>' for i, c in enumerate(cols))
    body = ''.join('<tr>' + (f'<td><label class="cb"><input type="checkbox" aria-label="Select row"></label></td>' if select else '') + ''.join(f'<td{al(i)}>{c}</td>' for i, c in enumerate(r)) + '</tr>' for r in rows)
    f = f'<div class="lb" style="display: flex; justify-content: space-between; gap: 12px; flex-wrap: wrap; align-items: center; padding: 4px 24px; border-top: 1px solid {LINE}"><span>{foot}</span><button class="tb" style="font-size: 13px">Next page</button></div>' if foot else ''
    h = f'<details style="padding: 0 24px; border-top: 1px solid {LINE}"><summary class="lb">How to read this table</summary><div class="mu" style="padding-bottom: 12px">{howto}</div></details>' if howto else ''
    tbl = f'<div style="overflow-x: auto"><table class="tcard" style="width: 100%; border-collapse: collapse; min-width: {minw}px"><thead><tr>{th}</tr></thead><tbody>{body}</tbody></table></div>'
    if not (title or action):
        title = '&nbsp;'
    return card(tbl + f + h, title=title, tone=tone, action=action, flush=True, sub=sub)

def stat(label, value, note='', tone=None, chip=''):
    ink, soft = TONES[tone] if tone else (INK, FILL)
    wash = f'background: linear-gradient(180deg, {soft}B3 0, #FFFFFF 72%)' if tone else ''
    return f'<a href="#" class="card" style="text-decoration: none; color: {INK}; {wash}"><span style="display: inline-flex; align-items: center; gap: 8px; font-weight: 600">{icon_tile(tone) if tone else ""}{label}</span><span class="n" style="font-size: 32px; line-height: 36px; font-weight: 600; letter-spacing: -0.02em; color: {ink}">{value}</span><span style="display: flex; gap: 8px; align-items: center; flex-wrap: wrap">{chip}<span class="lb">{note}</span></span></a>'

def grid(items, cols=4):
    return f'<div style="display: grid; grid-template-columns: repeat({cols}, minmax(0, 1fr)); gap: 16px">{"".join(items)}</div>'

def bars(rows, tone='markets'):
    """Horizontal bar list: rows = [(label, value)]."""
    ink = TONES[tone][0]; mx = max([v for _, v in rows] + [1])
    r = ''.join(f'<div style="display: grid; grid-template-columns: minmax(0, 9rem) minmax(0, 1fr) 3rem; align-items: center; gap: 12px; min-height: 32px"><a href="#" style="text-decoration: none">{l}</a><span aria-hidden="true" style="height: 10px; border-radius: 5px; background: {FILL}; overflow: hidden"><span style="display: block; height: 100%; width: {v / mx * 100:.0f}%; background: {ink}; border-radius: 5px"></span></span><span class="n" style="text-align: right">{v}</span></div>' for l, v in rows)
    return f'<div role="list">{r}</div>'

def columns_chart(values, labels, tone='signals', height=180):
    """Vertical bars: newest in full colour, earlier at 45%."""
    ink, soft = TONES[tone]; mx = max(values + [1])
    b = ''.join(f'<div style="flex: 1 1 0; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; gap: 6px; min-width: 0"><span title="{v}" style="width: 62%; height: {max(2, v / mx * (height - 24)):.0f}px; border-radius: 3px; background: {ink}; opacity: {1 if i == len(values) - 1 else 0.45}"></span><span class="lb" style="font-size: 11px; white-space: nowrap">{labels[i]}</span></div>' for i, v in enumerate(values))
    return f'<div role="img" aria-label="Bar chart" style="display: flex; gap: 4px; align-items: stretch; height: {height}px; border-bottom: 1px solid {LINE}">{b}</div>'

def stacked(parts):
    """parts = [(label, value, colour)] -> bar + legend."""
    tot = sum(v for _, v, _ in parts) or 1
    bar = ''.join(f'<span style="width: {v / tot * 100:.1f}%; background: {c}"></span>' for _, v, c in parts)
    leg = ''.join(f'<span><span style="display: inline-block; width: 10px; height: 10px; border-radius: 2px; background: {c}; margin-right: 6px"></span>{l} <span class="n">{v}</span></span>' for l, v, c in parts)
    return f'<div style="display: flex; flex-direction: column; gap: 8px"><div style="display: flex; height: 12px; border-radius: 6px; overflow: hidden; background: {FILL}">{bar}</div><div class="lb" style="display: flex; flex-wrap: wrap; gap: 8px 16px">{leg}</div></div>'

def section(title, inner, action=''):
    """A plain section on a record page (no card). Tables inside still come from table()."""
    return f'<section style="display: flex; flex-direction: column; gap: 12px; min-width: 0"><div style="display: flex; justify-content: space-between; align-items: baseline; gap: 12px; flex-wrap: wrap"><h2>{title}</h2>{action}</div>{inner}</section>'

def two(left, right):
    return f'<div style="display: flex; flex-wrap: wrap; gap: 40px; align-items: flex-start"><div style="flex: 3 1 560px; min-width: 0; display: flex; flex-direction: column; gap: 40px">{left}</div><aside aria-label="Related" style="flex: 1 1 280px; min-width: 0; display: flex; flex-direction: column; gap: 32px">{right}</aside></div>'

def rel(title, count, inner):
    return f'<section style="display: flex; flex-direction: column; gap: 8px"><div style="display: flex; justify-content: space-between; align-items: baseline"><h3>{title}</h3><span class="lb">{count}</span></div>{inner}</section>'

def status_line(text, priority=False):
    d = f'<span aria-hidden="true" style="width: 8px; height: 8px; border-radius: 50%; background: {ACT if priority else FAINT}; flex: none; display: inline-block"></span>'
    return f'<div style="display: flex; gap: 10px; align-items: center">{d}<span>{text}</span></div>'

def keyfields(items):
    """items = [(label, value_html, note)]; value_html may use dot()."""
    k = ''.join(f'<div style="display: flex; flex-direction: column; gap: 2px; min-width: 0"><span class="lb">{l}</span><span class="n" style="font-size: 20px; line-height: 28px; font-weight: 600">{v}</span><span class="lb">{s}</span></div>' for l, v, s in items)
    return f'<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(200px, 100%), 1fr)); gap: 24px; padding: 20px 0; border-top: 1px solid {LINE}; border-bottom: 1px solid {LINE}">{k}</div>'

def tabs(items, active):
    t = ''.join(f'<a href="{f + ".dc.html" if f != "#" else "#"}"{" class=\"on\"" if n == active else ""} role="tab" aria-selected="{"true" if n == active else "false"}">{n}</a>' for n, f in items)
    # Owner, 17 Nov 2026: every set of tabs is the segmented control (separate tabs, white selected tab on a grey track), as on Add page.
    return f'<div role="tablist" aria-label="Sections" class="tabl">{t}</div>'

def record_header(title, meta, actions, status, priority=False, extra=''):
    return f'<header style="display: flex; flex-direction: column; gap: 12px"><div style="display: flex; justify-content: space-between; align-items: flex-end; gap: 24px; flex-wrap: wrap"><div style="display: flex; flex-direction: column; gap: 6px; max-width: 760px"><h1>{title}</h1><span class="mu">{meta}</span></div><div style="display: flex; gap: 12px; flex-wrap: wrap">{actions}</div></div>{status_line(status, priority)}{extra}</header>'

def drawer(rtype, title, status, priority, fields, action, open_link, extra=''):
    f = ''.join(f'<div style="display: flex; justify-content: space-between; gap: 16px; padding: 10px 0; border-bottom: 1px solid {LINE}"><span class="mu">{a}</span><span style="text-align: right">{b}</span></div>' for a, b in fields)
    return f'''<aside aria-label="{rtype} details" style="flex: 0 0 420px; max-width: 100%; box-sizing: border-box; background: #FFFFFF; border-left: 1px solid {LINE}; box-shadow: -12px 0 32px rgba(26,29,33,0.08); padding: 24px; display: flex; flex-direction: column; gap: 18px; border-radius: 0 20px 20px 0">
<div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 12px"><div style="display: flex; flex-direction: column; gap: 4px"><span class="lb">{rtype}</span><h2>{title}</h2></div><button aria-label="Close" style="width: 44px; height: 44px; border: 0; background: none; font-size: 20px; color: {MUT}; cursor: pointer">×</button></div>
{status_line(status, priority)}
<div>{f}</div>
{extra}
<div style="display: flex; gap: 16px; align-items: center; flex-wrap: wrap; margin-top: auto">{action}<a class="tb" href="{open_link}.dc.html">Open full record</a></div>
</aside>'''

def added_automatically(items, runs='from the runs on 16 and 17 Nov 2026'):
    """Decision 23: the per-account list of what the Auto-accept job added. items = [(tone, kind, what, meta)]."""
    rows = ''.join(f'''<div style="display: flex; justify-content: space-between; align-items: center; gap: 12px; padding: 12px 24px; border-top: 1px solid {LINE}; flex-wrap: wrap">
<div style="display: flex; flex-direction: column; gap: 2px; min-width: 0"><div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap">{tag(k, t)}<span style="font-weight: 500">{w}</span></div><span class="lb">{AI()}{m}</span></div>
<div style="display: flex; gap: 12px; align-items: center"><button class="btn" style="min-height: 40px">Keep</button><button class="tb">Undo</button></div></div>''' for t, k, w, m in items)
    act = '<div style="display: flex; gap: 12px; align-items: center"><button class="tb">Undo all</button><button class="btn">Keep all</button></div>'
    return card(rows, title='Added automatically', tone='ask', action=act, flush=True, sub=f'{badge(len(items))} Pending review, {runs}')

def L(text, f='#', bold=True):
    href = f + '.dc.html' if f != '#' else '#'
    return f'<a href="{href}" style="text-decoration: none;{" font-weight: 600" if bold else ""}">{text}</a>'
def sub(t): return f'<div class="lb">{t}</div>'
def ailine(t): return f'<div class="mu" style="margin-top: 4px">{AI()}{t}</div>'

def write(path, html):
    with open(path, 'w') as fh: fh.write(html)
