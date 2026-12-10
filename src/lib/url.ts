/** Prefix an internal path with the site base. External, mailto and tel links pass through. */
export function url(path: string, base: string = import.meta.env.BASE_URL): string {
  if (/^[a-z][a-z0-9+.-]*:/i.test(path)) return path;
  const [p, hash] = path.split('#');
  const clean = p.replace(/^\/+/, '');
  const isFileOrDir = clean === '' || clean.endsWith('/') || /\.[a-z0-9]+$/i.test(clean);
  return `${base.replace(/\/+$/, '')}/${isFileOrDir ? clean : clean + '/'}${hash === undefined ? '' : '#' + hash}`;
}
