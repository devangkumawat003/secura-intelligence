# Shared shell + templates for Secura Marketing Intelligence (IA v4). Every screen is built from these.
OUT='/mnt/user-data/outputs/artifacts/4269cd5b-c14c-422e-9822-8765508df0f5/project/'
INK='#1A1D21'; MUT='#5E646E'; LINE='#E6E6E3'; FILL='#F1F1EE'; GROUND='#FBFBFA'; ACT='#B45309'; AIC='#3B5BA9'
H1=f'margin: 0; font-size: 40px; line-height: 44px; font-weight: 600; letter-spacing: -0.02em'
H2='margin: 0; font-size: 20px; line-height: 28px; font-weight: 600'
SMALL=f'font-size: 13px; line-height: 18px; color: {MUT}'
MUTED=f'color: {MUT}'
TH=f'padding: 10px 16px 10px 0; border-bottom: 1px solid {LINE}; font-size: 13px; font-weight: 500; color: {MUT}; text-align: left; white-space: nowrap'
TD=f'padding: 14px 16px 14px 0; border-bottom: 1px solid {LINE}; vertical-align: top'
BTN=f'height: 36px; padding: 0 14px; border-radius: 8px; border: 1px solid {LINE}; background: #FFFFFF; color: {INK}; font-size: 14px; font-weight: 500; white-space: nowrap; font-family: inherit'
PRIMARY=f'height: 36px; padding: 0 14px; border-radius: 8px; border: 0; background: {INK}; color: #FFFFFF; font-size: 14px; font-weight: 500; white-space: nowrap; font-family: inherit'
AMBER=f'height: 36px; padding: 0 14px; border-radius: 8px; border: 0; background: {ACT}; color: #FFFFFF; font-size: 14px; font-weight: 600; white-space: nowrap; font-family: inherit'
LINKBTN=f'border: 0; background: none; padding: 0; font-size: 14px; color: {INK}; text-decoration: underline; text-underline-offset: 3px; font-family: inherit; cursor: pointer'
TAG=f'font-size: 12px; font-weight: 500; color: {INK}; background: {FILL}; border-radius: 4px; padding: 1px 6px; white-space: nowrap'
SEL=f'width: 16px; height: 16px; accent-color: {INK}'
AI=f'<span style="font-size: 11px; font-weight: 600; color: {AIC}; margin-right: 6px">AI</span>'
DOT=f'<span aria-hidden="true" style="width: 8px; height: 8px; border-radius: 50%; background: {ACT}; flex: none; display: inline-block"></span>'

NAV=[('Work',[('Dashboard','P_Dashboard'),('Signals','P_Signals'),('Tasks','P_Tasks'),('Ask','P_Ask')]),
     ('CRM',[('Accounts','P_Accounts'),('Contacts','P_Contacts'),('Events','P_Events')]),
     ('Market',[('Tenders','P_Tenders'),('Permissions','P_Permissions'),('Funding','P_Funding'),('Competitors','P_Competitors'),('Dealers','P_Dealers')]),
     ('Enablement',[('Playbooks','P_Playbooks')]),
     ('Research',[('Territories','P_Territories'),('Research tasks','P_ResearchTasks'),('Data quality','P_DataQuality')]),
     ('Insights',[('Reports','P_RepCoverage')])]
BADGE={'Signals':'8','Tasks':'3'}

def sidebar(active):
    def item(n,f):
        on=n==active
        b=f'<span style="font-size: 12px; color: {MUT}">{BADGE[n]}</span>' if n in BADGE else ''
        return f'<a href="{f}.dc.html" style="display: flex; justify-content: space-between; align-items: center; height: 34px; padding: 0 10px; border-radius: 6px; text-decoration: none; font-size: 14px; color: {INK}; {"background: "+FILL+"; font-weight: 600" if on else ""}">{n}{b}</a>'
    groups=''.join(f'<div style="display: flex; flex-direction: column; gap: 2px"><span style="{SMALL}; padding: 0 10px 4px">{g}</span>{"".join(item(n,f) for n,f in items)}</div>' for g,items in NAV)
    return f'''<aside aria-label="Main navigation" style="flex: 0 0 236px; max-width: 100%; box-sizing: border-box; background: #FFFFFF; border-right: 1px solid {LINE}; padding: 16px 12px; display: flex; flex-direction: column; gap: 20px">
      <div style="display: flex; align-items: center; gap: 10px; padding: 4px 10px"><span aria-hidden="true" style="width: 22px; height: 22px; border-radius: 6px; background: {INK}; display: block"></span><span style="font-weight: 600">Secura Marketing Intelligence</span></div>
      <a href="P_Territories.dc.html" style="display: flex; flex-direction: column; gap: 0; padding: 8px 10px; border: 1px solid {LINE}; border-radius: 8px; text-decoration: none; color: {INK}"><span style="{SMALL}">Territory</span><span style="font-size: 14px; font-weight: 500">Europe</span></a>
      {groups}
      <div style="margin-top: auto; display: flex; flex-direction: column; gap: 2px; border-top: 1px solid {LINE}; padding-top: 12px">{item('Settings','P_SetAutomation') if active!='Settings' else item('Settings','P_SetAutomation')}
        <div style="display: flex; align-items: center; gap: 10px; padding: 8px 10px"><span aria-hidden="true" style="width: 28px; height: 28px; border-radius: 50%; background: {FILL}; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600">B</span><span style="display: flex; flex-direction: column"><span style="font-size: 14px">Bhim</span><span style="{SMALL}">Owner</span></span></div>
      </div>
    </aside>'''

def topbar(crumbs):
    c=' <span style="color: #B9BCC2">/</span> '.join(f'<a href="{f}.dc.html" style="color: {MUT}; text-decoration: none">{n}</a>' if f else f'<span style="color: {INK}">{n}</span>' for n,f in crumbs)
    return f'''<div style="height: 56px; border-bottom: 1px solid {LINE}; background: #FFFFFF; display: flex; align-items: center; gap: 16px; padding: 0 32px; box-sizing: border-box">
        <nav aria-label="Breadcrumb" style="font-size: 14px; flex: 1 1 auto; min-width: 0">{c}</nav>
        <a href="P_Ask.dc.html" style="flex: 0 1 300px; min-width: 0; height: 36px; border: 1px solid {LINE}; border-radius: 8px; padding: 0 12px; font-size: 14px; background: {GROUND}; color: {MUT}; display: flex; align-items: center; gap: 8px; text-decoration: none"><span style="font-size: 11px; font-weight: 600; color: {AIC}">AI</span>Ask about any account, contact or tender</a>
        <button aria-label="Notifications, 3 new" style="width: 36px; height: 36px; border-radius: 8px; border: 1px solid {LINE}; background: #FFFFFF; display: flex; align-items: center; justify-content: center"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" style="fill: none; stroke: {INK}; stroke-width: 1.5"><path d="M4 7a4 4 0 0 1 8 0v3l1.5 2h-11L4 10z"></path><path d="M6.5 14h3"></path></svg></button>
      </div>'''

def screen(title, active, crumbs, content, h=1400, drawer=None):
    main=f'<div style="max-width: 1120px; padding: 40px 40px 80px; box-sizing: border-box; display: flex; flex-direction: column; gap: 40px">{content}</div>'
    if drawer:
        main=f'<div style="display: flex; align-items: stretch; min-height: calc(100vh - 56px)"><div style="flex: 1 1 auto; min-width: 0; opacity: 0.55">{main}</div>{drawer}</div>'
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Public+Sans:wght@400;500;600&amp;display=swap">
<style>
body{{margin:0;background:{GROUND}}}
a{{color:{INK};text-decoration-color:#B9BCC2;text-underline-offset:3px}}a:hover{{text-decoration-color:{INK}}}
</style>
</helmet>
<div style="font-family: 'Public Sans', system-ui, sans-serif; color: {INK}; background: {GROUND}; min-height: 100vh; display: flex; flex-wrap: wrap; align-items: stretch; font-size: 15px; line-height: 22px">
  {sidebar(active)}
  <div style="flex: 999 1 640px; min-width: 0; display: flex; flex-direction: column">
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

def write(name, html): open(OUT+name+'.dc.html','w').write(html)

# ---------- building blocks ----------
def page_header(title, summary, actions=''):
    return f'<header style="display: flex; justify-content: space-between; align-items: flex-end; gap: 24px; flex-wrap: wrap"><div style="display: flex; flex-direction: column; gap: 6px; max-width: 760px"><h1 style="{H1}">{title}</h1><p style="margin: 0; {MUTED}">{summary}</p></div><div style="display: flex; gap: 8px; align-items: center; flex-wrap: wrap">{actions}</div></header>'

def filterbar(views, active=0, filters=(), search='Search'):
    v=''.join(f'<button style="height: 32px; padding: 0 14px; border-radius: 16px; border: 0; font-size: 14px; font-family: inherit; {"background: "+INK+"; color: #FFFFFF" if i==active else "background: "+FILL+"; color: "+INK}">{n}</button>' for i,n in enumerate(views))
    f=f'<button style="{LINKBTN}; color: {MUT}">Filter</button>' if filters else ''
    return f'''<div style="display: flex; gap: 16px; align-items: center; flex-wrap: wrap; margin-top: -16px">
      <div role="group" aria-label="Saved views" style="display: flex; gap: 8px; flex-wrap: wrap">{v}</div>
      <div style="margin-left: auto; display: flex; gap: 16px; align-items: center">{f}<label><span style="position: absolute; left: -9999px">{search}</span><input placeholder="{search}" style="height: 32px; width: 180px; border: 0; border-bottom: 1px solid {LINE}; padding: 0 2px; font-size: 14px; background: transparent; font-family: inherit"></label></div>
    </div>'''

def tiles(items):
    t=''.join(f'<div style="display: flex; flex-direction: column; gap: 2px; min-width: 0"><span style="font-size: 20px; line-height: 28px; font-weight: 600">{v}</span><span style="{SMALL}">{l}{", "+s_.lower() if s_ else ""}</span></div>' for l,v,s_ in items)
    return f'<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(180px, 100%), 1fr)); gap: 24px">{t}</div>'

def table(cols, rows, select=True, minw=900, total=None, bulk=('Assign','Export')):
    th=(f'<th style="{TH}; width: 28px"><input type="checkbox" aria-label="Select all" style="{SEL}"></th>' if select else '')+''.join(f'<th style="{TH}">{c}</th>' for c in cols)
    body=''.join('<tr>'+(f'<td style="{TD}"><input type="checkbox" aria-label="Select row" style="{SEL}"></td>' if select else '')+''.join(f'<td style="{TD}">{c}</td>' for c in r)+'</tr>' for r in rows)
    foot=f'<div style="display: flex; justify-content: space-between; padding-top: 12px; {SMALL}"><span>{total}{" · select rows to "+", ".join(b.lower() for b in bulk) if select and bulk else ""}</span><button style="{LINKBTN}; font-size: 13px">Next page</button></div>' if total else ''
    return f'<div><div style="overflow-x: auto"><table style="width: 100%; border-collapse: collapse; min-width: {minw}px"><thead><tr>{th}</tr></thead><tbody>{body}</tbody></table></div>{foot}</div>'

def simple_table(cols, rows, minw=600):
    return table(cols, rows, select=False, minw=minw)

def L(text, f, bold=True):
    return f'<a href="{f}.dc.html" style="text-decoration: none; {"font-weight: 600" if bold else ""}">{text}</a>'
def sub(t): return f'<div style="{SMALL}">{t}</div>'
def preview(f): return ''

def list_page(name, title, active, summary, actions, views, vactive, filters, tiles_items, cols, rows, total, crumbs=None, extra='', h=1300, drawer=None, bulk=('Assign','Export')):
    c=page_header(title, summary, actions)+filterbar(views, vactive, filters)+(tiles(tiles_items) if tiles_items else '')+table(cols, rows, total=total, bulk=bulk)+extra
    write(name, screen(title, active, crumbs or [(title,None)], c, h, drawer))

def status_line(text, priority=False):
    d=DOT if priority else f'<span aria-hidden="true" style="width: 8px; height: 8px; border-radius: 50%; background: #B9BCC2; flex: none; display: inline-block"></span>'
    return f'<div style="display: flex; gap: 10px; align-items: center; font-size: 17px; line-height: 26px">{d}<span>{text}</span></div>'

def keyfields(items):
    k=''.join(f'<div style="display: flex; flex-direction: column; gap: 2px; min-width: 0; padding-right: 16px"><span style="{SMALL}">{l}</span><span style="font-size: 20px; line-height: 28px; font-weight: 600">{v}</span><span style="{SMALL}">{s}</span></div>' for l,v,s in items)
    return f'<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(180px, 100%), 1fr)); gap: 24px">{k}</div>'

def tabs(items, active):
    t=''.join(f'<a href="{f}.dc.html" role="tab" aria-selected="{"true" if n==active else "false"}" style="text-decoration: none; padding: 10px 0; font-size: 14px; {"font-weight: 600; border-bottom: 2px solid "+INK+"; margin-bottom: -1px" if n==active else "color: "+MUT}">{n}</a>' for n,f in items)
    return f'<div role="tablist" style="display: flex; gap: 24px; border-bottom: 1px solid {LINE}; flex-wrap: wrap">{t}</div>'

def section(title, inner, action=''):
    return f'<section style="display: flex; flex-direction: column; gap: 8px; min-width: 0"><div style="display: flex; justify-content: space-between; align-items: baseline; gap: 12px"><h2 style="{H2}">{title}</h2>{action}</div>{inner}</section>'

def related(blocks):
    b=''.join(f'<section style="display: flex; flex-direction: column; gap: 8px"><div style="display: flex; justify-content: space-between; align-items: baseline"><h3 style="margin: 0; font-size: 14px; font-weight: 600">{t}</h3><span style="{SMALL}">{n}</span></div>{inner}</section>' for t,n,inner in blocks)
    return f'<aside aria-label="Related" style="flex: 1 1 280px; min-width: 0; display: flex; flex-direction: column; gap: 28px">{b}</aside>'

def record_page(name, active, crumbs, rtype, title, meta, actions, status, priority, kf, tablist, tabname, content, rel=None, h=1500):
    head=f'<header style="display: flex; justify-content: space-between; align-items: flex-end; gap: 24px; flex-wrap: wrap"><div style="display: flex; flex-direction: column; gap: 8px; max-width: 760px"><h1 style="{H1}">{title}</h1><span style="{MUTED}">{meta}</span></div><div style="display: flex; gap: 8px; flex-wrap: wrap">{actions}</div></header>'
    body=f'<div style="display: flex; flex-wrap: wrap; gap: 40px; align-items: flex-start"><div style="flex: 3 1 560px; min-width: 0; display: flex; flex-direction: column; gap: 28px">{content}</div>{rel or ""}</div>'
    c=f'<div style="display: flex; flex-direction: column; gap: 16px">{head}{status_line(status,priority)}</div>'+keyfields(kf)+tabs(tablist,tabname)+body
    write(name, screen(title+' — '+tabname, active, crumbs, c, h))

def drawer(rtype, title, status, priority, fields, action, open_link, extra=''):
    f=''.join(f'<div style="display: flex; justify-content: space-between; gap: 16px; padding: 10px 0; border-bottom: 1px solid {LINE}"><span style="{MUTED}">{a}</span><span style="text-align: right">{b}</span></div>' for a,b in fields)
    return f'''<aside aria-label="{rtype} details" style="flex: 0 0 400px; max-width: 100%; box-sizing: border-box; background: #FFFFFF; border-left: 1px solid {LINE}; box-shadow: -12px 0 32px rgba(26,29,33,0.08); padding: 24px; display: flex; flex-direction: column; gap: 18px">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 12px"><div style="display: flex; flex-direction: column; gap: 4px"><span style="{SMALL}">{rtype}</span><h2 style="margin: 0; font-size: 20px; line-height: 28px; font-weight: 600">{title}</h2></div><a href="{open_link[1]}.dc.html" aria-label="Close" style="text-decoration: none; font-size: 20px; color: {MUT}; padding: 0 4px">×</a></div>
      {status_line(status, priority)}
      <div>{f}</div>
      {extra}
      <div style="display: flex; gap: 12px; align-items: center; flex-wrap: wrap; margin-top: auto">{action}<a href="{open_link[0]}.dc.html" style="font-size: 14px">Open full record</a></div>
    </aside>'''

def ailine(t): return f'<div style="{MUTED}; margin-top: 4px">{AI}{t}</div>'
