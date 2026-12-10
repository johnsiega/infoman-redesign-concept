import { z } from 'astro/zod';

export const PRODUCT_SLUGS = ['sureway', 'slm', 'rptas', 'erp-supply-chain', 'hrdesk', 'progress', 'data-direct', 'flexhr'] as const;

export const site = z.object({
  company: z.literal('Information Managers, Inc.'),
  description: z.string().min(1),
  address: z.string().min(1),
  phones: z.array(z.string().min(1)).min(1),
  salesEmail: z.literal('sales@infomaninc.com'),
  careersEmail: z.literal('admin@infomaninc.com'),
  officialUrl: z.literal('https://www.infomaninc.com'),
});
export const product = z.object({
  slug: z.enum(PRODUCT_SLUGS),
  title: z.string().min(1),
  productName: z.string().min(1),
  summary: z.string().min(1).max(200),
  details: z.array(z.string().min(1)).default([]),
  hasPage: z.boolean(),
  logo: z.string().min(1),
});
export const job = z.object({ title: z.string().min(1), group: z.enum(['Sales', 'ERP', 'Application Development', 'Trainee']) });
export const service = z.object({ title: z.string().min(1), summary: z.string().min(1) });
export const client = z.object({ name: z.string().min(1) });
export type Product = z.infer<typeof product>;
