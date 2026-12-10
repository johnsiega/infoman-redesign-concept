import { describe, it, expect } from 'vitest';
import { products, clients, services } from '../../src/content';

const ORDER = ['sureway', 'slm', 'rptas', 'erp-supply-chain', 'hrdesk', 'progress', 'data-direct', 'flexhr'];

describe('home content copied from infomaninc.com', () => {
  it('lists the 8 product lines in their menu order', () => expect(products.map((p) => p.slug)).toEqual(ORDER));
  it('has no product pages in option A', () => expect(products.filter((p) => p.hasPage)).toEqual([]));
  it('has the 4 services and 6 clients from their homepage', () => {
    expect(services).toHaveLength(4);
    expect(clients).toHaveLength(6);
  });
});
