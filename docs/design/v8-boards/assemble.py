# Lay out every board from the group manifests on the canvas: one titled band per sidebar
# section, boards in rows of PER_ROW, the screen's plan as a sticky under each board.
import json, os, datetime, glob
S = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(S, '..', 'canvas8', 'project', 'canvas.json')
heights = json.load(open(os.path.join(S, 'heights.json')))
items = []
for g in ['a', 'b', 'c', 'd']:
    p = os.path.join(S, f'manifest_{g}.json')
    if os.path.exists(p):
        items += json.load(open(p))
for it in items:  # trust the measured height when present
    it['h'] = int(max(it.get('h', 0), heights.get(it['file'], 0), 600))

def section_of(it):
    return it['title'].split(' · ')[0].strip()

order_sections = []
by = {}
for it in items:
    s = section_of(it)
    if s not in by:
        by[s] = []; order_sections.append(s)
    by[s].append(it)

W, GAP, ROWGAP, PER_ROW, STICKY_H = 1440, 80, 120, 6, 260
boards, order, notes = {}, [], {}
y = 0
notes['intro'] = {'x': 0, 'y': -520, 'w': 1440, 'fill': 'gray', 'text': 'V8 redesign of every screen, 17 Nov 2026. Same layout and words as today; the approved colours; every table in a card; decision 23 (auto-accept with Undo) where it shows. Names and numbers come from the dev database. The note under each screen says what changes on it.'}
for si, s in enumerate(order_sections):
    rows = [by[s][i:i + PER_ROW] for i in range(0, len(by[s]), PER_ROW)]
    notes[f't{si}'] = {'x': 0, 'y': y, 'text': s, 'kind': 'title1', 'maxW': PER_ROW * W + (PER_ROW - 1) * GAP}
    y += 260
    for row in rows:
        x = 0; tallest = 0
        for it in row:
            f = it['file']
            boards[f] = {'x': x, 'y': y, 'w': W, 'h': it['h'], 'title': it['title'], 'expand': 'fill'}
            order.append(f)
            notes['n_' + f.replace('.dc.html', '')] = {'x': x, 'y': y + it['h'] + 60, 'w': W, 'size': 'l', 'fill': 'teal', 'text': it.get('plan', '')}
            tallest = max(tallest, it['h'])
            x += W + GAP
        y += tallest + 60 + STICKY_H + ROWGAP
    y += 200

# Main.dc.html: the sitemap and colour key, first on the canvas
import sys; sys.path.insert(0, S)
from kit8 import *
def sitemap():
    secs = ''
    for s in order_sections:
        links = ''.join(f'<li><a href="{it["file"]}">{E(it["title"].split(" · ", 1)[-1])}</a> <span class="lb">{E(it.get("route", ""))}</span></li>' for it in by[s])
        secs += card(f'<ul style="list-style: none; padding: 0; gap: 4px">{links}</ul>', title=f'{E(s)} <span class="lb" style="font-weight: 400">{len(by[s])}</span>')
    keys = ''.join(f'<span style="display: inline-flex; align-items: center; gap: 8px; min-width: 180px">{icon_tile(t)}{t.capitalize()}</span>' for t in TONES)
    dots = ''.join(f'<span style="min-width: 180px">{dot(w, k)}</span>' for w, k in [('Verified', 'verified'), ('Likely', 'likely'), ('Single weak source', 'weak'), ('Sources disagree', 'disagree'), ('Fresh', 'fresh'), ('Ageing', 'ageing'), ('Stale', 'stale')])
    content = page_header('Every screen', f'{len(items)} screens in {len(order_sections)} sections. Same layout and words as today, with the approved colours. Every table sits in a card.')
    content += card(f'<div style="display: flex; flex-wrap: wrap; gap: 12px 24px">{keys}</div><div style="display: flex; flex-wrap: wrap; gap: 12px 24px">{dots}</div><div style="display: flex; gap: 12px; align-items: center; flex-wrap: wrap">{prio()}<span class="pri">Main button</span><span class="lb">Amber only for Priority and the one main button on a screen.</span></div>', title='Colours', tone='dashboard')
    content += f'<div style="display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; align-items: start">{secs}</div>'
    return content
html = screen('Every screen', 'Dashboard', [('Every screen', None)], sitemap(), 1600)
write(os.path.join(S, '..', 'canvas8', 'project', 'Main.dc.html'), html)
import subprocess
subprocess.run(['node', os.path.join(S, 'measure.cjs'), 'Main.dc.html'], env={**os.environ, 'NODE_PATH': '/Users/flytbasemacbookm5-1/Git/secura-intelligence/node_modules'}, check=True)
mh = json.load(open(os.path.join(S, 'heights.json')))['Main.dc.html']
mh = (mh + 9) // 10 * 10
write(os.path.join(S, '..', 'canvas8', 'project', 'Main.dc.html'), screen('Every screen', 'Dashboard', [('Every screen', None)], sitemap(), mh))
boards = {'Main.dc.html': {'x': 0, 'y': -(mh + 700), 'w': W, 'h': mh, 'title': 'Every screen', 'expand': 'fill'}, **boards}
order = ['Main.dc.html'] + order
notes['intro']['x'] = W + GAP; notes['intro']['y'] = -(mh + 700)

canvas = {'v': 3, 'createdOnFiles': {'v': 1, 'at': datetime.datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ')},
          'title': 'Secura colour plan, every screen', 'launch': {'view': 'canvas'}, 'pages': [],
          'boards': boards, 'order': order, 'notes': notes, 'designSystems': []}
json.dump(canvas, open(OUT, 'w'), ensure_ascii=False)
print(len(boards), 'boards in', len(order_sections), 'sections:', ', '.join(f'{s} ({len(by[s])})' for s in order_sections))
missing = [it['file'] for it in items if not os.path.exists(os.path.join(S, '..', 'canvas8', 'project', it['file']))]
print('missing files:', missing)
