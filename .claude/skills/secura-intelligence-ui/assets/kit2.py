import kit
from kit import *
NAV2=[('Home','K_Home'),('Ask','K_Ask'),('Leads','K_Leads'),('Accounts','K_Accounts'),('Contacts','K_Contacts'),('Events','K_Events'),('Outreach','K_Outreach')]
def sidebar2(active):
    def item(n,f):
        on=n==active
        return f'<a href="{f}.dc.html" style="display: flex; align-items: center; height: 36px; padding: 0 12px; border-radius: 6px; text-decoration: none; font-size: 15px; color: {INK}; {"background: "+FILL+"; font-weight: 600" if on else ""}">{n}</a>'
    return f'''<aside aria-label="Main navigation" style="flex: 0 0 220px; max-width: 100%; box-sizing: border-box; background: #FFFFFF; border-right: 1px solid {LINE}; padding: 20px 12px; display: flex; flex-direction: column; gap: 24px">
      <div style="display: flex; align-items: center; gap: 10px; padding: 0 12px"><span aria-hidden="true" style="width: 22px; height: 22px; border-radius: 6px; background: {INK}; display: block"></span><span style="font-weight: 600">Secura Marketing Intelligence</span></div>
      <button style="display: flex; flex-direction: column; align-items: flex-start; padding: 8px 12px; border: 1px solid {LINE}; border-radius: 8px; background: #FFFFFF; font-family: inherit; color: {INK}; text-align: left"><span style="{SMALL}">Showing</span><span style="font-size: 14px; font-weight: 500">All countries</span></button>
      <nav style="display: flex; flex-direction: column; gap: 2px">{"".join(item(n,f) for n,f in NAV2)}</nav>
      <a href="K_ResearchSources.dc.html" style="margin-top: auto; display: flex; align-items: center; height: 36px; padding: 0 12px; border-radius: 6px; text-decoration: none; font-size: 15px; color: {INK}; {'background: '+FILL+'; font-weight: 600' if active=='Settings' else ''}">Settings</a>
      <div style="display: flex; align-items: center; gap: 10px; padding: 8px 12px"><span aria-hidden="true" style="width: 28px; height: 28px; border-radius: 50%; background: {FILL}; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 600">B</span><span style="font-size: 14px">Bhim</span></div>
    </aside>'''
def topbar2(crumbs):
    c=' <span style="color: #B9BCC2">/</span> '.join(f'<a href="{f}.dc.html" style="color: {MUT}; text-decoration: none">{n}</a>' if f else f'<span style="color: {INK}">{n}</span>' for n,f in crumbs)
    return f'''<div style="height: 56px; border-bottom: 1px solid {LINE}; background: #FFFFFF; display: flex; align-items: center; gap: 16px; padding: 0 40px; box-sizing: border-box">
        <nav aria-label="Breadcrumb" style="font-size: 14px; flex: 1 1 auto; min-width: 0">{c}</nav>
        <a href="K_Ask.dc.html" style="flex: 0 1 320px; min-width: 0; height: 36px; border: 1px solid {LINE}; border-radius: 8px; padding: 0 12px; font-size: 14px; background: {GROUND}; color: {MUT}; display: flex; align-items: center; gap: 8px; text-decoration: none"><span style="font-size: 11px; font-weight: 600; color: {AIC}">AI</span>Ask about any lead, champion or event</a>
      </div>'''
kit.sidebar=sidebar2; kit.topbar=topbar2
def lbl(t): return f'<span style="{SMALL}">{t}</span>'
def gap_row(t, action='Ask agent to find'): return f'<div style="display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 16px; padding: 12px 0; border-bottom: 1px solid {LINE}; align-items: baseline"><span>{t}</span><a href="K_Ask.dc.html" style="font-size: 14px; white-space: nowrap">{action}</a></div>'
def collapsible(title, summary, inner):
    return f'<details style="border-top: 1px solid {LINE}; padding-top: 16px"><summary style="cursor: pointer; display: flex; justify-content: space-between; gap: 16px; list-style: none"><span style="{H2}">{title}</span><span style="{SMALL}">{summary} · Show</span></summary><div style="padding-top: 16px; display: flex; flex-direction: column; gap: 16px">{inner}</div></details>'

def filter_controls(items, search='Search'):
    field=lambda lab,ctrl: f'<label style="display: flex; flex-direction: column; gap: 4px; min-width: 0; {SMALL}">{lab}{ctrl}</label>'
    ctl=f'height: 36px; width: 100%; box-sizing: border-box; border: 1px solid {LINE}; border-radius: 8px; padding: 0 10px; font-family: inherit; font-size: 14px; background: #FFFFFF; color: {INK}'
    cells=field('Search',f'<input placeholder="{search}" style="{ctl}">')+''.join(field(lab,f'<select style="{ctl}">'+''.join(f'<option>{o}</option>' for o in opts)+'</select>') for lab,opts in items)
    return f'''<div style="display: flex; flex-direction: column; gap: 8px">
      <div style="display: flex; justify-content: space-between; align-items: baseline"><span style="{SMALL}; font-weight: 600; color: {INK}">Filters</span><button style="{LINKBTN}; font-size: 13px; color: {MUT}">Clear filters</button></div>
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(160px, 100%), 1fr)); gap: 12px">{cells}</div>
    </div>'''

def th_info(name, tip):
    return f'<span style="display: inline-flex; gap: 6px; align-items: center">{name}<button aria-label="About {name}: {tip}" title="{tip}" style="width: 16px; height: 16px; border-radius: 50%; border: 1px solid #B9BCC2; background: #FFFFFF; color: {MUT}; font-size: 10px; font-weight: 600; line-height: 14px; padding: 0; font-family: inherit; cursor: help">?</button></span>'
def help_details(title, rows):
    body=''.join(f'<div style="display: grid; grid-template-columns: 180px minmax(0, 1fr); gap: 16px; padding: 8px 0; border-top: 1px solid {LINE}"><span style="font-weight: 600">{a}</span><span style="{MUTED}">{b}</span></div>' for a,b in rows)
    return f'<details style="max-width: 860px"><summary style="cursor: pointer; font-size: 14px; color: {MUT}">{title}</summary><div style="padding-top: 8px">{body}</div></details>'
