import { it, expect } from 'vitest';
import { tel } from '../../src/lib/tel';

it('turns their display number into an international tel: link', () => {
  expect(tel('(632) 8 843-1786')).toBe('tel:+63288431786');
});
