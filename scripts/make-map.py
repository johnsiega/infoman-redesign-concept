"""Draw src/assets/office-map.svg from an Overpass JSON extract (not committed; see docs/DECISION_LOG.md).
Usage: python scripts/make-map.py path/to/map.json
Query: (way[highway~primary..pedestrian](around:300,14.5560227,121.0157464); way[building](around:170,...)); out geom;
Map data (c) OpenStreetMap contributors, ODbL."""
import html, json, math, sys

OFFICE = 36782196  # State Condominium I
SCALE = 4          # px per metre
els = json.load(open(sys.argv[1], encoding='utf-8'))['elements']
office = next(e for e in els if e['id'] == OFFICE)
lat0 = sum(p['lat'] for p in office['geometry'][:-1]) / (len(office['geometry']) - 1)
lon0 = sum(p['lon'] for p in office['geometry'][:-1]) / (len(office['geometry']) - 1)

def xy(p):
    return (800 + (p['lon'] - lon0) * math.cos(math.radians(lat0)) * 111320 * SCALE,
            500 - (p['lat'] - lat0) * 110540 * SCALE)
def path(pts, close=False):
    return 'M' + ' L'.join(f'{x:.0f} {y:.0f}' for x, y in pts) + (' Z' if close else '')

buildings = ''.join(f'<path d="{path(map(xy, e["geometry"]), True)}"/>' for e in els if 'building' in e['tags'] and e['id'] != OFFICE)
roads = [e for e in els if 'highway' in e['tags']]
streets = ''.join(f'<path d="{path(map(xy, e["geometry"]))}"/>' for e in roads)

# The train runs down Salcedo Street from the north and stops at the point nearest the building.
salcedo = [xy(p) for e in roads if e['tags'].get('name') == 'Salcedo Street' for p in e['geometry']]
segments = [(xy(a), xy(b)) for e in roads if e['tags'].get('name') == 'Salcedo Street' for a, b in zip(e['geometry'], e['geometry'][1:])]
def nearest(a, b, q=(800, 500)):
    dx, dy = b[0] - a[0], b[1] - a[1]
    t = max(0, min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dy) / (dx * dx + dy * dy or 1)))
    return (a[0] + t * dx, a[1] + t * dy)
front = min((nearest(a, b) for a, b in segments), key=lambda p: math.dist(p, (800, 500)))
north = sorted({p for p in salcedo if p[1] < front[1] - 20}, key=lambda p: p[1])
route = path([(north[0][0], north[0][1] - 600), *north, front])

labels = []
for name in sorted({e['tags'].get('name', '') for e in roads} - {''}):
    # The longest stretch whose middle is in the picture. Salcedo is always named, however short its pieces.
    spans = [(a, b) for e in roads if e['tags'].get('name') == name for a, b in zip(map(xy, e['geometry']), map(xy, e['geometry'][1:]))
             if 380 < (a[0] + b[0]) / 2 < 1220 and 120 < (a[1] + b[1]) / 2 < 880 and (name == 'Salcedo Street' or math.dist(a, b) >= 130)]
    if not spans: continue
    a, b = max(spans, key=lambda s: math.dist(*s))
    if a[0] > b[0]: a, b = b, a
    mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
    labels.append(f'<text x="{mx:.0f}" y="{my + 6:.0f}" text-anchor="middle" transform="rotate({math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])):.0f} {mx:.0f} {my:.0f})">{html.escape(name)}</text>')

shape = path(map(xy, office['geometry']), True)
svg = f'''<g class="map__blocks">{buildings}</g><g class="map__streets">{streets}</g><g class="map__labels">{''.join(labels)}</g>
<path class="map__route" d="{route}"/><path class="map__route map__route--done" d="{route}"/>
<path class="map__office" d="{shape}"/><text class="map__name" x="{min(xy(q)[0] for q in office["geometry"]):.0f}" y="{max(xy(q)[1] for q in office["geometry"]) + 30:.0f}">State Condominium I</text>
'''
open('src/assets/office-map.svg', 'w', encoding='utf-8', newline='\n').write(f'<!-- Map data (c) OpenStreetMap contributors, ODbL. -->\n{svg}')
print(len(svg), 'bytes; front at', [round(v) for v in front], '; labels', len(labels))
