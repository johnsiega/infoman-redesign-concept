import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const files = readdirSync('dist', { recursive: true, encoding: 'utf8' });
const read = (ext: RegExp) => files.filter((f) => ext.test(f)).map((f) => readFileSync(join('dist', f), 'utf8')).join('\n');

describe('Line Map v1', () => {
  it('ships Archivo (width axis) and Hanken Grotesk, and no Noto Sans', () => {
    const fonts = files.filter((f) => f.endsWith('.woff2'));
    expect(fonts).toEqual(expect.arrayContaining([
      expect.stringContaining('archivo-latin-wdth-normal'),
      expect.stringContaining('hanken-grotesk-latin-wght-normal'),
    ]));
    expect(fonts.filter((f) => f.includes('noto-sans'))).toEqual([]);
    expect(read(/\.(css|html)$/)).toMatch(/font-stretch:\s*62% 125%/);
  });

  it('homepage hero reads "Your Total Solution Provider."', () => {
    const h1 = readFileSync('dist/index.html', 'utf8').match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? '';
    expect(h1.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()).toBe('Your Total Solution Provider.');
  });
});
