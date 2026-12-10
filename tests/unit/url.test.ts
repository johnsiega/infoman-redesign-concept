import { describe, it, expect } from 'vitest';
import { url } from '../../src/lib/url';

describe('url() puts every internal link under the GitHub Pages base path', () => {
  it('prefixes a page path and adds the trailing slash', () => {
    expect(url('/contact', '/repo')).toBe('/repo/contact/');
  });
  it('accepts a base that already ends in a slash', () => {
    expect(url('/contact', '/repo/')).toBe('/repo/contact/');
  });
  it('maps the home page to the base itself', () => {
    expect(url('/', '/repo/')).toBe('/repo/');
  });
  it('does not add a slash to a file path', () => {
    expect(url('/assets/infoman-brand/logo3.png', '/repo/')).toBe('/repo/assets/infoman-brand/logo3.png');
  });
  it('keeps a hash after the trailing slash', () => {
    expect(url('/#services', '/repo/')).toBe('/repo/#services');
  });
  it('works when the base is the root', () => {
    expect(url('/contact', '/')).toBe('/contact/');
  });
  it('leaves external, mailto and tel links untouched', () => {
    expect(url('https://www.infomaninc.com', '/repo/')).toBe('https://www.infomaninc.com');
    expect(url('mailto:sales@infomaninc.com', '/repo/')).toBe('mailto:sales@infomaninc.com');
    expect(url('tel:+63288431786', '/repo/')).toBe('tel:+63288431786');
  });
});
