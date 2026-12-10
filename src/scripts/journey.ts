// The one-page journey (spec §9): a zig-zag line, a train that parks at each stop, and a map at the end.
// Without this script every section simply shows.
const journey = document.querySelector<HTMLElement>('.journey');
if (journey) {
  const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector(s) as unknown as T;
  const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
  const train = $('.train'), word = $('.journey__title'), hero = $('.hero__in'), bar = $('.sign');
  const ahead = $<SVGPathElement>('.journey__line .ahead'), done = $<SVGPathElement>('.journey__line .done');
  const stops = [...journey.querySelectorAll<HTMLElement>('.stop')];
  const dotOf = (s: HTMLElement) => s.querySelector('.dot')!.getBoundingClientRect();
  const map = $('.map'), stage = $('.map__stage'), canvas = $('.map__canvas'), info = $('.map__info');
  const wide = () => innerWidth >= 896;
  // What scrolls past while the map stays put: the whole section beside the details, or just the map's stage above them.
  const track = () => (wide() ? map : stage);
  let drawOffice: ((p: number, covered: number) => void) | undefined;

  let marks: number[] = [], total = 0, now = 0, goal = 0, from = 0, began = 0, frame = 0, flight = 0;
  let here: HTMLElement | undefined;

  document.documentElement.classList.add('is-live');

  // Transit-map line: straight down, a 45 degree swing, straight down again.
  function layout() {
    const box = journey!.getBoundingClientRect();
    const dots = stops.map((s) => { const d = dotOf(s); return [d.left + d.width / 2 - box.left, d.top + d.height / 2 - box.top]; });
    let x = dots[0][0], y = word.offsetTop + word.offsetHeight / 2, length = 0, path = `M${x} ${y}`;
    marks = dots.map(([nx, ny]) => {
      const dx = Math.abs(nx - x), mid = (y + ny) / 2;
      path += ` L${x} ${mid - dx / 2} L${nx} ${mid + dx / 2} L${nx} ${ny}`;
      length += ny - y - dx + dx * Math.SQRT2;
      [x, y] = [nx, ny];
      return length;
    });
    path += ` L${x} ${journey!.offsetHeight}`;
    ahead.setAttribute('d', path);
    done.setAttribute('d', path);
    total = ahead.getTotalLength();
    done.style.strokeDasharray = `${total}`;
    now = goal = from = Math.min(now, total);
    update();
  }

  // The line only ever goes down, so a height maps to one length along it.
  function lengthAtY(y: number) {
    let a = 0, b = total;
    for (let i = 0; i < 18; i++) {
      const m = (a + b) / 2;
      if (ahead.getPointAtLength(m).y < y) a = m; else b = m;
    }
    return a;
  }

  function draw() {
    const p = ahead.getPointAtLength(now), a = ahead.getPointAtLength(now - 40), b = ahead.getPointAtLength(now + 40);
    const turn = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI - 90;
    train.style.transform = `translate(${p.x - train.offsetWidth / 2}px, ${p.y - train.offsetHeight / 2}px) rotate(${turn}deg)`;
    done.style.strokeDashoffset = `${total - now}`;
  }

  function tick(time: number) {
    const k = clamp((time - began) / 1000), ease = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
    now = from + (goal - from) * ease;
    draw();
    if (k < 1) frame = requestAnimationFrame(tick);
  }

  function jump(length: number) {
    cancelAnimationFrame(frame);
    now = goal = from = length;
    draw();
  }

  const haze = (el: HTMLElement, amount: number, px: number) => {
    const p = clamp(amount);
    el.style.filter = p ? `blur(${p * px}px) opacity(${1 - p * 0.85})` : '';
  };

  function update() {
    if (!total) return; // the line is not drawn yet; layout() calls this again once it is
    const top = journey!.getBoundingClientRect().top;
    const dots = stops.map(dotOf);
    let index = -1;
    dots.forEach((d, i) => { if (d.top <= innerHeight * 0.65) index = i; });

    // Where the screen's middle is on the line: the train follows this while the page scrolls itself.
    const following = lengthAtY(Math.min(innerHeight * 0.55 - top, journey!.offsetHeight - train.offsetHeight));
    if (flight) jump(following);
    // Before the first station the scroll itself drives the train out of the word.
    else if (index < 0) jump(lengthAtY(Math.min(innerHeight * 0.6 - top, dots[0].top - top)));
    else {
      const parked = marks[index];
      // A stop taller than the screen: ride along the top edge until the next dot comes up.
      const edgeY = bar.offsetHeight + 8 + train.offsetHeight / 2 - top;
      const edge = edgeY > ahead.getPointAtLength(parked).y ? lengthAtY(Math.min(edgeY, journey!.offsetHeight - train.offsetHeight / 2)) : 0;
      if (edge > parked) jump(edge);
      else if (parked !== goal) { cancelAnimationFrame(frame); from = now; goal = parked; began = performance.now(); frame = requestAnimationFrame(tick); }
      else draw();
    }

    const next = stops[index];
    if (next !== here) {
      here?.classList.remove('here');
      next?.classList.add('here');
      here = next;
    }
    stops.slice(0, index + 1).forEach((s) => s.classList.add('on'));

    haze(hero, innerWidth >= 1024 ? scrollY / (innerHeight * 0.65) : 1 - hero.getBoundingClientRect().bottom / (innerHeight * 0.6), 24);
    stops.forEach((s) => haze(s.querySelector<HTMLElement>('.card')!, 1 - s.getBoundingClientRect().bottom / (innerHeight * 0.45), 12));
    drawMap();
  }

  // Scrolling zooms in on the office while the train drives down Salcedo Street to it.
  function drawMap() {
    const box = track().getBoundingClientRect();
    const p = clamp((bar.offsetHeight - box.top) / (box.height - canvas.offsetHeight));
    drawOffice?.(p, wide() ? info.offsetWidth : 0);
    map.classList.toggle('arrived', p > 0.6);
  }

  // The map and Street View come from other hosts, so they load only when Contact is near.
  new IntersectionObserver(async ([entry], observer) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    const street = $<HTMLIFrameElement>('.map__street');
    street.src = street.dataset.src!;
    try {
      // The map needs 3D graphics, which some browsers have switched off.
      if (!document.createElement('canvas').getContext('webgl2')) throw new Error('no WebGL');
      const { createOfficeMap } = await import('./map');
      drawOffice = createOfficeMap(canvas);
      drawMap();
    } catch (error) {
      console.warn('Map left out:', error);
      map.classList.add('no-map'); // Contact reads as an ordinary section, with its link to Google Maps
      if (flight || location.hash === '#contact') flyTo('#contact');
    }
  }, { rootMargin: '1200px' }).observe(map);

  // In-page links scroll there quickly instead of jumping, so the train is seen travelling.
  const targetY = (hash: string) => {
    if (!hash) return 0;
    const el = document.getElementById(hash.slice(1))!;
    if (el !== map || map.classList.contains('no-map')) return el.getBoundingClientRect().top + scrollY - bar.offsetHeight - 24;
    return track().getBoundingClientRect().bottom + scrollY - canvas.offsetHeight - bar.offsetHeight;
  };

  function stopFlight() {
    if (!flight) return;
    cancelAnimationFrame(flight);
    flight = 0;
    update();
  }

  function flyTo(hash: string) {
    stopFlight();
    const start = scrollY, began = performance.now();
    const step = (time: number) => {
      const k = clamp((time - began) / 1300), ease = k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2;
      // The target is read each frame, in case fonts or images move it.
      scrollTo(0, start + (targetY(hash) - start) * ease);
      if (k < 1) { flight = requestAnimationFrame(step); return; }
      flight = 0;
      update();
      if (hash) document.getElementById(hash.slice(1))!.focus({ preventScroll: true });
    };
    flight = requestAnimationFrame(step);
  }

  document.addEventListener('click', (e) => {
    const link = (e.target as Element).closest<HTMLAnchorElement>('a[href]:not(.skip-link)');
    if (!link || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const to = new URL(link.href);
    if (to.origin !== location.origin || to.pathname !== location.pathname) return;
    e.preventDefault();
    history.pushState(null, '', link.href);
    flyTo(to.hash);
  });
  // The visitor takes over as soon as they scroll or press a key themselves.
  for (const type of ['wheel', 'touchstart', 'keydown']) addEventListener(type, stopFlight, { passive: true });

  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', layout);
  new ResizeObserver(layout).observe(journey); // also runs once now, and again when fonts load
  if (location.hash && document.getElementById(location.hash.slice(1))) addEventListener('load', () => setTimeout(() => scrollTo(0, targetY(location.hash)))); // after WebKit's own jump to the section
}
