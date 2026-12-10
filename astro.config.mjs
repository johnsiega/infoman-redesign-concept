import { defineConfig } from 'astro/config';
import { SITE, BASE } from './repo.config.mjs';

export default defineConfig({ site: SITE, base: BASE, trailingSlash: 'always' });
