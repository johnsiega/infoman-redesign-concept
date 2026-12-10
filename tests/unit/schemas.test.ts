import { describe, it, expect } from 'vitest';
import { site, product, job } from '../../src/content/schemas';

const goodProduct = { slug: 'slm', title: 'Lending', productName: 'SLM', summary: 'From their copy.', hasPage: false, logo: "a.png" };
const goodSite = {
  company: 'Information Managers, Inc.',
  description: 'Their meta description.',
  address: 'Their address as on the Contact page',
  phones: ['(632) 8 843-1786', '(632) 8 843-6581'],
  salesEmail: 'sales@infomaninc.com',
  careersEmail: 'admin@infomaninc.com',
  officialUrl: 'https://www.infomaninc.com',
};

describe('content schemas fail the build on bad content', () => {
  it('accepts a valid product', () => expect(product.safeParse(goodProduct).success).toBe(true));
  it('rejects a product with no title', () => {
    const { title, ...noTitle } = goodProduct;
    expect(product.safeParse(noTitle).success).toBe(false);
  });
  it('rejects a product with no product name', () => {
    const { productName, ...rest } = goodProduct;
    expect(product.safeParse(rest).success).toBe(false);
  });
  it('rejects an unknown product slug', () => expect(product.safeParse({ ...goodProduct, slug: 'crm' }).success).toBe(false));
  it('rejects a summary over 200 characters', () =>
    expect(product.safeParse({ ...goodProduct, summary: 'x'.repeat(201) }).success).toBe(false));
  it('accepts a job in a known group', () => expect(job.safeParse({ title: 'Sales Executive', group: 'Sales' }).success).toBe(true));
  it('rejects an unknown job group', () => expect(job.safeParse({ title: 'Sales Executive', group: 'Marketing' }).success).toBe(false));
  it('accepts the real site contacts', () => expect(site.safeParse(goodSite).success).toBe(true));
  it('rejects a site whose sales email is not sales@infomaninc.com', () =>
    expect(site.safeParse({ ...goodSite, salesEmail: 'sales@example.com' }).success).toBe(false));
  it('rejects a site with no phone numbers', () => expect(site.safeParse({ ...goodSite, phones: [] }).success).toBe(false));
});
