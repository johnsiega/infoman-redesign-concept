// Every built page, as a path relative to the base ('' = home).
import { readdirSync } from 'node:fs';

export const routes: string[] = readdirSync('dist', { recursive: true, encoding: 'utf8' })
  .map((f) => f.replaceAll('\\', '/'))
  .filter((f) => f.endsWith('index.html'))
  .map((f) => f.replace(/index\.html$/, ''))
  .sort();
