// The Contact map (spec §9): OpenFreeMap tiles under our own building, route and train. Loaded only when Contact is near.
import { Map as LibreMap, setWorkerUrl } from 'maplibre-gl';
// Vite has to build the library's worker and hand the library its address.
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url';
import 'maplibre-gl/dist/maplibre-gl.css';
import office from '../assets/office.json';

setWorkerUrl(workerUrl);
const clamp = (v: number) => Math.min(1, Math.max(0, v));

export function createOfficeMap(canvas: HTMLElement) {
  const $ = <T extends Element>(s: string) => canvas.querySelector(s) as unknown as T;
  const building = $<SVGPolygonElement>('.map__office'), ahead = $<SVGPolylineElement>('.map__route');
  const done = $<SVGPolylineElement>('.map__route--done'), train = $<SVGImageElement>('.map__train'), label = $<SVGTextElement>('.map__name');
  const ring = office.building as [number, number][], route = office.route as [number, number][];
  const front: [number, number] = [ring.reduce((n, p) => n + p[0], 0) / ring.length, ring.reduce((n, p) => n + p[1], 0) / ring.length];
  const map = new LibreMap({
    container: $<HTMLElement>('.map__tiles'),
    style: 'https://tiles.openfreemap.org/styles/liberty',
    center: front,
    zoom: 16,
    interactive: false, // the page scroll is the only control, so the map never traps it
    attributionControl: false, // credited by our own links, which are always visible
  });
  let progress = 0, covered = 0;

  function draw(p = progress, right = covered) {
    [progress, covered] = [p, right];
    const ease = 1 - (1 - p) ** 2;
    map.jumpTo({ center: front, zoom: 16.4 + 2 * ease, padding: { right: covered, left: 0, top: 0, bottom: 0 } });
    const px = (c: [number, number]) => map.project(c);
    const shape = ring.map(px);
    building.setAttribute('points', shape.map((q) => `${q.x},${q.y}`).join(' '));
    label.setAttribute('x', `${shape.reduce((n, q) => n + q.x, 0) / shape.length}`);
    label.setAttribute('y', `${Math.max(...shape.map((q) => q.y)) + 28}`);

    const pts = route.map(px);
    const lengths = pts.slice(1).map((q, i) => Math.hypot(q.x - pts[i].x, q.y - pts[i].y));
    const total = lengths.reduce((a, b) => a + b, 0);
    // The point (and heading) at a distance along the route.
    const at = (d: number) => {
      let i = 0;
      while (i < lengths.length - 1 && d > lengths[i]) d -= lengths[i++];
      const a = pts[i], b = pts[i + 1], t = clamp(d / (lengths[i] || 1));
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, i, turn: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI - 90 };
    };
    // Drive the last stretch: from above the view down to the building's door.
    const nose = total - canvas.clientHeight * 0.45 * (1 - clamp(p / 0.8));
    const head = at(nose), middle = at(nose - 43);
    train.setAttribute('transform', `translate(${middle.x} ${middle.y}) rotate(${middle.turn}) translate(-15 -43)`);
    ahead.setAttribute('points', pts.map((q) => `${q.x},${q.y}`).join(' '));
    done.setAttribute('points', [...pts.slice(0, head.i + 1), head].map((q) => `${q.x},${q.y}`).join(' '));
  }

  map.on('resize', () => draw());
  return draw;
}
