import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { products, clients, services } from '../../src/content';

const ORDER = ['sureway', 'slm', 'rptas', 'erp-supply-chain', 'hrdesk', 'progress', 'data-direct', 'flexhr'];

describe('home content copied from infomaninc.com', () => {
  it('lists the 8 product lines in their menu order', () => expect(products.map((p) => p.slug)).toEqual(ORDER));
  it('has no product pages in option A', () => expect(products.filter((p) => p.hasPage)).toEqual([]));
  it('gives each station its product page details, except payroll', () =>
    expect(products.map((p) => p.details.length)).toEqual([4, 4, 4, 6, 0, 3, 4, 3]));
  it('has a logo file for every station', () =>
    expect(products.filter((p) => !existsSync(`public/assets/product-logos/${p.logo}`))).toEqual([]));
  it('has the 4 services and 6 clients from their homepage', () => {
    expect(services).toHaveLength(4);
    expect(clients).toHaveLength(6);
  });
});
