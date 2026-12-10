// The train waits at each dot until the next one comes up the screen (spec §3, "Station stops").
const journey = document.querySelector<HTMLElement>('.journey');
if (journey) {
  const track = journey.querySelector<HTMLElement>('.track')!;
  const trail = journey.querySelector<HTMLElement>('.trail')!;
  const train = journey.querySelector<HTMLElement>('.train')!;
  const stops = [...journey.querySelectorAll<HTMLElement>('.station, .stop__marker')];
  const dotTop = (el: HTMLElement) => el.getBoundingClientRect().top + parseFloat(getComputedStyle(el, '::before').top);
  let current: HTMLElement | undefined;

  const update = () => {
    const line = innerHeight * 0.65;
    const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
    let index = -1;
    stops.forEach((el, i) => { if (atEnd || dotTop(el) <= line) index = i; });

    const next = stops[index];
    // Nose 6px above the dot, so the lit dot stays visible.
    const box = track.getBoundingClientRect();
    const parked = next ? Math.max(0, dotTop(next) - box.top - 6 - train.offsetHeight) : 0;
    // A station taller than the screen: ride along the top edge until the next dot comes up.
    const edge = Math.min(8 - box.top, box.height - train.offsetHeight);
    const y = Math.max(parked, edge);
    // No glide while riding the edge, or the train lags behind the scroll.
    journey.classList.toggle('is-riding', edge > parked);
    train.style.setProperty('--y', `${y}px`);
    trail.style.setProperty('--y', `${next ? y + train.offsetHeight / 2 : 0}px`);

    if (next !== current) {
      current?.classList.remove('is-arrived');
      next?.classList.add('is-arrived');
      current = next;
    }
    // Everything passed keeps its details, including stops skipped by a jump link.
    stops.slice(0, index + 1).forEach((el) => el.classList.add('is-seen'));
  };

  journey.classList.add('journey--stops');
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  new ResizeObserver(update).observe(journey); // also runs once now, and again when fonts load
}
