import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { BASE } from '../../repo.config.mjs';

// Finds root-relative refs in href/src/action/poster, srcset and CSS url(). Protocol-relative (//) refs are ignored.
function bareRefs(text: string, base: string): string[] {
  const refs: string[] = [];
  for (const m of text.matchAll(/(?:href|src|action|poster)\s*=\s*["'](\/[^"']*)["']/g)) refs.push(m[1]);
  for (const m of text.matchAll(/srcset\s*=\s*["']([^"']*)["']/g))
    for (const part of m[1].split(',')) refs.push(part.trim().split(/\s+/)[0]);
  for (const m of text.matchAll(/url\(\s*["']?(\/[^)"']*)["']?\s*\)/g)) refs.push(m[1]);
  return refs.filter((r) => r.startsWith('/') && !r.startsWith('//') && !r.startsWith(base));
}

describe('bareRefs self-check', () => {
  it('flags a bare href but not a base-prefixed src', () => {
    expect(bareRefs('<a href="/contact/">x</a><img src="/repo/a.png">', '/repo/')).toEqual(['/contact/']);
  });
  it('flags bare CSS url() and srcset entries, and ignores protocol-relative refs', () => {
    expect(bareRefs('a{background:url(/x.png)} <img srcset="/a.png 1x, /repo/b.png 2x"> <a href="//cdn.x/y">', '/repo/'))
      .toEqual(['/a.png', '/x.png']);
  });
});

const files = readdirSync('dist', { recursive: true, encoding: 'utf8' }).filter((f) => /\.(html|css)$/.test(f));

describe(`every built page and stylesheet keeps links under ${BASE}`, () => {
  it('dist contains at least one HTML page', () => {
    expect(files.some((f) => f.endsWith('.html'))).toBe(true);
  });
  for (const f of files) {
    it(`${f} has no bare root-relative link`, () => {
      expect(bareRefs(readFileSync(join('dist', f), 'utf8'), BASE)).toEqual([]);
    });
  }
});
