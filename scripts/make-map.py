"""Write src/assets/office.json (the building and the train's way to it) from an Overpass JSON extract.
Usage: python scripts/make-map.py path/to/map.json
Query: way[highway](around:300,14.5560227,121.0157464); way[building](around:170,...); out geom;
Data (c) OpenStreetMap contributors, ODbL. The extract itself is not committed."""
import json, math, sys

OFFICE = 36782196  # State Condominium I
els = json.load(open(sys.argv[1], encoding='utf-8'))['elements']
office = next(e for e in els if e['id'] == OFFICE)['geometry']
lat0 = sum(p['lat'] for p in office[:-1]) / (len(office) - 1)
lon0 = sum(p['lon'] for p in office[:-1]) / (len(office) - 1)
K = math.cos(math.radians(lat0))

# Work in flat, equally scaled units so "nearest" means nearest.
def xy(p): return ((p['lon'] - lon0) * K, p['lat'] - lat0)
def lonlat(q): return [round(lon0 + q[0] / K, 6), round(lat0 + q[1], 6)]

salcedo = [list(map(xy, e['geometry'])) for e in els if e['tags'].get('name') == 'Salcedo Street']
def nearest(a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]
    t = max(0, min(1, -(a[0] * dx + a[1] * dy) / (dx * dx + dy * dy or 1)))
    return (a[0] + t * dx, a[1] + t * dy)
front = min((nearest(a, b) for line in salcedo for a, b in zip(line, line[1:])), key=lambda p: math.hypot(*p))
# The train comes down Salcedo Street from the north and stops in front of the building.
north = sorted({p for line in salcedo for p in line if p[1] > front[1] + 0.00005}, key=lambda p: -p[1])
out = {'route': [lonlat(p) for p in [*north, front]], 'building': [[p['lon'], p['lat']] for p in office]}
json.dump(out, open('src/assets/office.json', 'w', encoding='utf-8', newline='\n'), separators=(',', ':'))
print(len(out['route']), 'route points; front', out['route'][-1])
