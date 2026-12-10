# Infoman Redesign Concept, Option A (Phases 0–4) Implementation Plan

> **Superseded from Task 6 on** by `docs/superpowers/plans/2026-12-10-option-a-line-map.md` (the Line Map journey design). Tasks 1–5 below are done and committed. Don't execute anything here from Task 6 onwards.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
>
> **Project override:** this project uses **inline execution** (superpowers:executing-plans) because every task has a human approval gate.

**Goal:** Build and deploy a four-page (Home, Solutions, Careers, Contact) static Astro concept of infomaninc.com on GitHub Pages. Every safeguard must be live from the first deploy.

**Architecture:**
- The content is hand-copied JSON, validated by zod at build time.
- One `Base` layout carries the safeguards: the banner, the "(Concept)" title, `noindex`, and the official-site link.
- Every internal URL goes through `url()` so it carries the GitHub Pages base path.
- Vitest covers the pure logic and scans the built output. Playwright and axe run against `astro preview` at the base path.

**Tech Stack:**
- Astro 7.x, static output.
- Hand-written CSS with custom properties.
- zod, via `astro/zod`.
- Vitest 5.x.
- `@playwright/test` 1.65.x, with `@axe-core/playwright`.
- GitHub Actions: `withastro/action` and `actions/deploy-pages`.

## Global Constraints

Copied from `docs/DEVELOPMENT_PROCESS.md` §2, §4 and §7, and from John's instructions on 2026-12-10.

**Every page carries these safeguards:**
- **Banner text, exactly:** "Unofficial redesign concept by John Cedrick Siega. Not affiliated with or endorsed by Information Managers, Inc. Visit the official site: infomaninc.com". The link points to `https://www.infomaninc.com`.
- **Title:** the tab title ends with `(Concept)`.
- **Meta:** `<meta name="robots" content="noindex, nofollow">`.
- **robots.txt:** `User-agent: *` / `Disallow: /`.

**Site behaviour:**
- **Forms:** any form is demo-only. Submitting shows "Demo only, nothing was sent" and makes no network request. Option A has no forms.
- **Base path:** every internal link and asset goes through `url()`, which uses `import.meta.env.BASE_URL`. No bare `/`-rooted links in the built HTML or CSS.
- **No third-party hosts at runtime:** no Google Fonts, no embedded map, no CDN. Fonts are self-hosted or come from the system.
- **No icon request:** `<link rel="icon" href="data:,">` prevents a 404 on `/favicon.ico`.

**Content and assets:**
- **Real content only:** copy comes from infomaninc.com, and client names only from their site. No invented stats, testimonials, dates or client names. Anything dated 2016 or earlier is shown with its date and not presented as current.
- **Logo:** `assets/img/logo3.png` is copied byte-identical to `public/assets/infoman-brand/logo3.png`. It's served with a plain `<img>`, never through `astro:assets` or `<Image>`.
- **Navigation:** links only to pages that exist.

**Private material:**
- `docs/private/` is gitignored. It must never be committed, quoted in commits, or mentioned in the README.
- This plan does not open anything in `docs/private/`.

**Tests:**
- Tests come first, and the red output is pasted to John. Implementation starts only after John approves the test.
- The red run must fail on an assertion, never on an import error.
- No test makes a live request to infomaninc.com.

**Budgets:**
- Homepage: ≤ 500,000 bytes transferred.
- Other pages: ≤ 800,000 bytes.
- 375 × 812: no sideways scroll, and tap targets ≥ 44 px.
- axe: zero serious or critical issues.
- Exactly one `<h1>` per page.

**Ask John before you:**
- create the GitHub repo,
- push,
- enable Pages,
- install anything outside the project, such as Playwright browsers in `%LOCALAPPDATA%`.

**Commits:**
- Local commits are covered by John's approval of this plan.
- Always `git add` explicit paths. Never use `git add .` or `-A`.

## Notes for John

- **robots.txt doesn't protect a project site.** Crawlers only read `robots.txt` at the host root (`johnsiega.github.io/robots.txt`), so `/<repo>/robots.txt` is ignored. We still ship and test it because it's on the never-cut list. The guard that actually works is the `noindex, nofollow` meta tag, so the README and `VALIDATION.md` don't overclaim `robots.txt`.
- **Content is loaded from a plain module.** Content is parsed by `src/content/index.ts` with zod, instead of Astro's `content.config.ts` collections. Four JSON arrays don't need collection loaders. A plain module still fails the build on bad content, and Vitest can import it without the Astro runtime. This deviates from §5's file list, so it gets logged in `DECISION_LOG.md` in Task 17.
- **Suggested repo name:** `infoman-redesign-concept`, giving the base path `/infoman-redesign-concept/`. Having "concept" in the URL reinforces the label. It's set once in `repo.config.mjs` and must match the GitHub repo name exactly, case included.

## File Map

| File | Responsibility |
|---|---|
| `repo.config.mjs` | The only place that holds the GitHub user and repo name. Exports `SITE` and `BASE`. |
| `astro.config.mjs` | `site`, `base`, `trailingSlash: 'always'` |
| `vitest.config.ts` | Limits Vitest to `tests/unit/` |
| `playwright.config.ts` | `baseURL` at the base path. Uses a local preview server unless `LIVE_URL` is set. |
| `src/lib/url.ts` | `url(path, base?)`, the base-path helper |
| `src/lib/nav.ts` | The list of nav items. A page is added only once it exists. |
| `src/content/schemas.ts` | zod schemas and `PRODUCT_SLUGS` |
| `src/content/index.ts` | Imports each JSON file, parses it, and exports typed arrays. A parse failure fails the build. |
| `src/content/{site,products,services,clients,jobs}.json` | Copy taken by hand from infomaninc.com |
| `src/styles/{tokens,global}.css` | Design tokens, then base styles |
| `src/layouts/Base.astro` | Head safeguards, banner, header, main, footer |
| `src/components/{ConceptBanner,Header,MobileNav,Footer,ProductCard}.astro` | The shell, plus the product card |
| `src/pages/{index,solutions,careers,contact}.astro` | The four option A pages |
| `public/robots.txt`, `public/assets/infoman-brand/logo3.png` | Static files |
| `tests/unit/{url,built-links,schemas,content}.test.ts` | Unit tests and the scan of `dist/` |
| `tests/e2e/routes.ts` | Lists the built routes from `dist/` |
| `tests/e2e/{safeguards,console,hosts,mobile,a11y,weight,links,nav,footer,pages}.spec.ts` | Browser suite |
| `.github/workflows/deploy.yml` | Test, then build, then deploy |
| `docs/brand-spec.md`, `docs/VALIDATION.md`, `README.md` | Docs |

---

# Phase 0: Setup

### Task 1: Scaffold the project and git

**Files:**
- Create: `package.json`, `repo.config.mjs`, `astro.config.mjs`, `vitest.config.ts`, `tsconfig.json`, `src/pages/index.astro` (stub)
- Modify: `.gitignore`, only if the check in Step 6 fails

**Interfaces:**
- Produces:
  - `repo.config.mjs` exports `GH_USER`, `REPO`, `SITE` and `BASE` (`'/infoman-redesign-concept/'`).
  - The npm scripts `build`, `preview`, `test:unit`, `test:e2e`, `test` and `check:private`.

- [ ] **Step 1: Create `package.json`, then install dependencies into the project**

```json
{
  "name": "infoman-redesign-concept",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "astro dev",
    "build": "astro build",
    "preview": "astro preview",
    "test:unit": "vitest run",
    "test:e2e": "playwright test",
    "test": "npm run build && npm run test:unit && npm run test:e2e",
    "check:private": "node -e \"const o=require('child_process').execSync('git ls-files docs/private').toString();if(o){console.error('docs/private is tracked:\\n'+o);process.exit(1)}\""
  }
}
```

Run:
- `npm i astro`
- `npm i -D vitest @playwright/test @axe-core/playwright`

- [ ] **Step 2: Create `repo.config.mjs`**

```js
// The only place the repo name lives. It must equal the GitHub repo name exactly (case included).
export const GH_USER = 'johnsiega';
export const REPO = 'infoman-redesign-concept';
export const SITE = `https://${GH_USER}.github.io`;
export const BASE = `/${REPO}/`;
```

- [ ] **Step 3: Create `astro.config.mjs`, `vitest.config.ts` and `tsconfig.json`**

```js
// astro.config.mjs
import { defineConfig } from 'astro/config';
import { SITE, BASE } from './repo.config.mjs';

export default defineConfig({ site: SITE, base: BASE, trailingSlash: 'always' });
```

```ts
// vitest.config.ts: keeps Vitest away from the Playwright specs
import { defineConfig } from 'vitest/config';
export default defineConfig({ test: { include: ['tests/unit/**/*.test.ts'] } });
```

```json
{ "extends": "astro/tsconfigs/strict", "include": [".astro/types.d.ts", "**/*"], "exclude": ["dist"] }
```

- [ ] **Step 4: Create the stub page `src/pages/index.astro`**

```astro
<html lang="en"><head><meta charset="utf-8" /><title>stub</title></head><body><p>stub</p></body></html>
```

- [ ] **Step 5: Check that it builds and previews at the base path**

Run `npm run build`. Expected: `dist/index.html` exists.

Run `npm run preview`, open `http://localhost:4321/infoman-redesign-concept/`, and expect "stub". Then stop the server.

- [ ] **Step 6: Set up Playwright's browser (ASK John first if one is needed)**

1. Run `npx playwright --version` and list `$env:LOCALAPPDATA\ms-playwright`.
2. If a `chromium-*` build matching this Playwright version is already there, stop here.
3. If not, **ask John** to choose one of:
   - **(a)** `npx playwright install chromium`, which installs to `%LOCALAPPDATA%`, outside the project.
   - **(b)** `PLAYWRIGHT_BROWSERS_PATH=0`, which installs under `node_modules`. In that case, set the same variable in the `test:e2e` script.

- [ ] **Step 7: Run `git init` and check that `docs/private` is ignored before anything is staged**

Run:
- `git init -b main`
- `git check-ignore -v docs/private/FINDINGS_FOR_INFOMAN.md docs/private/infoman-crawl.json`, expecting both files to match `.gitignore:6:docs/private/`
- `git status --porcelain --ignored docs/private`, expecting only `!! docs/private/`

If either check fails, stop and tell John.

- [ ] **Step 8: Commit**

```bash
git add .gitignore package.json package-lock.json repo.config.mjs astro.config.mjs vitest.config.ts tsconfig.json src/pages/index.astro docs/DEVELOPMENT_PROCESS.md docs/DECISION_LOG.md docs/superpowers/plans/2026-12-10-option-a-phases-0-4.md tests/fixtures/legacy-urls.json .claude/skills/web-design-engineer
npm run check:private
git commit -m "chore: scaffold Astro project with GitHub Pages base path"
```

---

### Task 2: Base-path URL helper

**Files:**
- Create: `src/lib/url.ts`
- Test: `tests/unit/url.test.ts`

**Interfaces:**
- Produces: `url(path: string, base?: string): string`. `base` defaults to `import.meta.env.BASE_URL`.

- [ ] **Step 1: Write the failing test**

```ts
// tests/unit/url.test.ts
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
```

Stub:

```ts
// src/lib/url.ts
export function url(path: string, base: string = import.meta.env.BASE_URL): string {
  return '';
}
```

- [ ] **Step 2: Run it and confirm it fails on assertions**

Run: `npx vitest run tests/unit/url.test.ts`. Expected: 7 failures like `expected '' to be '/repo/contact/'`.

- [ ] **Step 3: ⛔ GATE: paste the red output to John and wait for approval**

- [ ] **Step 4: Implement**

```ts
// src/lib/url.ts
/** Prefix an internal path with the site base. External/mailto/tel links pass through. */
export function url(path: string, base: string = import.meta.env.BASE_URL): string {
  if (/^[a-z][a-z0-9+.-]*:/i.test(path)) return path;
  const [p, hash] = path.split('#');
  const clean = p.replace(/^\/+/, '');
  const isFileOrDir = clean === '' || clean.endsWith('/') || /\.[a-z0-9]+$/i.test(clean);
  return `${base.replace(/\/+$/, '')}/${isFileOrDir ? clean : clean + '/'}${hash === undefined ? '' : '#' + hash}`;
}
```

- [ ] **Step 5: Run it and confirm all 7 tests pass**

Run: `npx vitest run tests/unit/url.test.ts`.

- [ ] **Step 6: Commit**

```bash
git add src/lib/url.ts tests/unit/url.test.ts
git commit -m "feat: base-path url helper"
```

---

### Task 3: Scan the built output for bare links

**Files:**
- Test: `tests/unit/built-links.test.ts`
- Temporarily modify: `src/pages/index.astro`, adding a violation for the red run and reverting it after

**Interfaces:**
- Consumes: `BASE` from `repo.config.mjs`, and a built `dist/`
- Produces: `bareRefs(text, base)`, local to the test file

- [ ] **Step 1: Write the test**

```ts
// tests/unit/built-links.test.ts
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
```

- [ ] **Step 2: Add a temporary violation to the stub and build**

In `src/pages/index.astro`, replace `<p>stub</p>` with `<p>stub <a href="/contact">bare</a></p>`. Then run `npm run build`.

- [ ] **Step 3: Run it and confirm it fails on the assertion**

Run: `npx vitest run tests/unit/built-links.test.ts`.

Expected:
- `index.html has no bare root-relative link` fails with `expected [ '/contact' ] to deeply equal []`.
- The self-checks pass.

- [ ] **Step 4: ⛔ GATE: paste the red output to John and wait for approval**

- [ ] **Step 5: Revert the violation and confirm it's gone**

Restore `<p>stub</p>`. Run `npm run build` and `npx vitest run tests/unit/built-links.test.ts`, and expect a PASS. Then run `git diff src/pages/index.astro` and expect empty output.

- [ ] **Step 6: Commit**

```bash
git add tests/unit/built-links.test.ts
git commit -m "test: fail the build output on bare root-relative links"
```

---

### Task 4: Safeguard browser tests (red until Task 9)

**Files:**
- Create: `playwright.config.ts`, `tests/e2e/routes.ts`
- Test: `tests/e2e/safeguards.spec.ts`

**Interfaces:**
- Produces:
  - `routes: string[]` from `tests/e2e/routes.ts`. It's sorted and relative to the base: `''`, `'careers/'`, and so on.
  - `LIVE_URL` support: when set, tests run against that URL with no local server.

- [ ] **Step 1: Write the Playwright config and the routes helper**

```ts
// playwright.config.ts
import { defineConfig, devices } from '@playwright/test';
import { BASE } from './repo.config.mjs';

const local = `http://localhost:4321${BASE}`;
const live = process.env.LIVE_URL; // e.g. https://johnsiega.github.io/infoman-redesign-concept/

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? 'github' : 'list',
  use: { ...devices['Desktop Chrome'], baseURL: live ?? local },
  // url points at the base path, because the root 404s on a project site and would never count as ready
  webServer: live ? undefined : { command: 'npm run preview', url: local, reuseExistingServer: !process.env.CI },
});
```

```ts
// tests/e2e/routes.ts: every built page, as a path relative to the base ('' = home)
import { readdirSync } from 'node:fs';

export const routes: string[] = readdirSync('dist', { recursive: true, encoding: 'utf8' })
  .map((f) => f.replaceAll('\\', '/'))
  .filter((f) => f.endsWith('index.html'))
  .map((f) => f.replace(/index\.html$/, ''))
  .sort();
```

- [ ] **Step 2: Write the failing test**

```ts
// tests/e2e/safeguards.spec.ts
import { test, expect } from '@playwright/test';
import { routes } from './routes';

test('the home page is built', () => {
  expect(routes).toContain('');
});

for (const route of routes) {
  test.describe(`/${route}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(route);
    });

    test('shows the unofficial-concept banner with a link to the official site', async ({ page }) => {
      const banner = page.getByRole('region', { name: 'Concept notice' });
      await expect(banner).toContainText(
        'Unofficial redesign concept by John Cedrick Siega. Not affiliated with or endorsed by Information Managers, Inc. Visit the official site: infomaninc.com',
      );
      await expect(banner.getByRole('link', { name: 'infomaninc.com', exact: true }))
        .toHaveAttribute('href', 'https://www.infomaninc.com');
    });

    test('tab title ends with (Concept)', async ({ page }) => {
      await expect(page).toHaveTitle(/\(Concept\)$/);
    });

    test('tells search engines not to index or follow', async ({ page }) => {
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
    });
  });
}

test('robots.txt disallows everything', async ({ request }) => {
  const res = await request.get('robots.txt');
  expect(res.status()).toBe(200);
  expect((await res.text()).replace(/\r/g, '')).toMatch(/^User-agent: \*\nDisallow: \/$/m);
});
```

- [ ] **Step 3: Run it and confirm it fails on assertions**

Run: `npm run build`, then `npx playwright test tests/e2e/safeguards.spec.ts`.

Expected: 4 failures.
- The banner region isn't found: `element(s) not found`, which is an assertion timeout.
- The title is `"stub"`.
- The meta element isn't found.
- `robots.txt` returns status 404.

`the home page is built` passes.

- [ ] **Step 4: ⛔ GATE: paste the red output to John and wait for approval**

This ends the Phase 0 gate. These tests stay red until Task 9.

- [ ] **Step 5: Commit**

```bash
git add playwright.config.ts tests/e2e/routes.ts tests/e2e/safeguards.spec.ts
git commit -m "test: safeguard browser specs (red until the shell exists)"
```

---

# Phase 1: Design system and v0

### Task 5: Design Read, audit and brand spec

Use the `web-design-engineer` skill in **Redesign · Overhaul** mode. Read the skill's `SKILL.md` Steps 2–3 and `references/redesign-protocol.md`. Read `references/design-calibration.md` for the dials. Load at most one style-recipe file.

**Files:**
- Create: `docs/brand-spec.md`, `public/assets/infoman-brand/logo3.png`

- [ ] **Step 1: Read their site, live and read-only**

Use the built-in browser on `https://www.infomaninc.com`. From `getComputedStyle` and their stylesheets, record:
- the colour roles,
- the type families and scale,
- the logo path,
- the nav labels and order, which is a protected contract,
- the homepage section order,
- the product menu labels.

Nothing from this step goes into tests.

- [ ] **Step 2: Copy the logo unmodified and verify it**

Run:
- `curl -fsSL https://www.infomaninc.com/assets/img/logo3.png -o public/assets/infoman-brand/logo3.png`
- `node -e "const b=require('fs').readFileSync('public/assets/infoman-brand/logo3.png');console.log(b.length,b.readUInt32BE(16),b.readUInt32BE(20),require('crypto').createHash('sha256').update(b).digest('hex'))"`

Expected: a PNG that is 360 × 72. Record the byte size and sha256 in `brand-spec.md`.

If it isn't 360 × 72, stop and tell John.

- [ ] **Step 3: Write `docs/brand-spec.md`**

Include:
- **Redesign brief:** the before-and-after plan from `redesign-protocol.md` §6. That's mode, Preserve, Improve, Remove, protected contracts, highest-risk change, and rollback.
- **Design Read:** the YAML block with the five dials.
- **Positioning:** the answers to the four positioning questions.
- **Design Decisions:** palette, typography, spacing, radius, shadow and motion. Typography must be self-hosted or the system stack, and fit the 500 KB budget.
- **Assets:** `logo3.png` with its path, its size (360 × 72), its sha256, the note "low resolution, a vector is needed, do not redraw", and its source URL.
- **Content sources:** the URL of each infomaninc.com page that copy was taken from.

- [ ] **Step 4: 🛑 Skill Checkpoint 1: show John the Design Read and tokens. Wait for "confirm" before Task 6**

- [ ] **Step 5: Commit**

```bash
git add docs/brand-spec.md public/assets/infoman-brand/logo3.png
git commit -m "docs: design read, tokens and brand assets"
```

---

### Task 6: Tokens and the v0 homepage

**Files:**
- Create: `src/styles/tokens.css`, `src/styles/global.css`
- Modify: `src/pages/index.astro`, replacing the stub with the v0

**Interfaces:**
- Produces: CSS custom properties named in `brand-spec.md`, for example `--color-*`, `--font-*`, `--space-*` and `--radius-*`. Later components use only these.

- [ ] **Step 1: Write `tokens.css` from the Design Decisions, then the base `global.css`**

`global.css` covers the reset, body type, focus ring, a `.skip-link`, and `a, button { min-height: 44px }` for standalone controls.

- [ ] **Step 2: Build the v0 `index.astro`**

The v0 has:
- the real section order: hero, the 8 product lines, services, clients, contact, footer;
- the declared tokens;
- the logo through `url('/assets/infoman-brand/logo3.png')` in a plain `<img>`;
- labelled placeholders where copy isn't collected yet, such as `[8 product lines — copy in Phase 3]`. Never invented text.

Every link goes through `url()`.

- [ ] **Step 3: Self-check**

Run `npm run build` and `npx vitest run`. `url` and `built-links` must pass.

Take screenshots at 375 and 1280 wide in the built-in browser against `npm run preview`.

- [ ] **Step 4: 🛑 Skill Checkpoint 2 (Phase 1 gate): show John the screenshots and design assumptions. Wait for v0 approval**

Revise and re-show until John approves.

- [ ] **Step 5: Commit**

```bash
git add src/styles/tokens.css src/styles/global.css src/pages/index.astro
git commit -m "feat: design tokens and v0 homepage"
```

---

# Phase 2: Shell

### Task 7: Content schemas and `site.json`

**Files:**
- Create: `src/content/schemas.ts`, `src/content/index.ts`, `src/content/site.json`, and the empty arrays `src/content/{products,services,clients,jobs}.json`, each containing `[]`
- Test: `tests/unit/schemas.test.ts`

**Interfaces:**
- Produces:
  - from `schemas.ts`: `site`, `product`, `job`, `service`, `client` and `PRODUCT_SLUGS`;
  - from `index.ts`: `siteInfo: Site`, `products: Product[]`, `services`, `clients` and `jobs`.

- [ ] **Step 1: Write the failing test**

```ts
// tests/unit/schemas.test.ts
import { describe, it, expect } from 'vitest';
import { site, product, job } from '../../src/content/schemas';

const goodProduct = { slug: 'slm', title: 'Lending', summary: 'From their copy.', hasPage: false };
const goodSite = {
  company: 'Information Managers, Inc.',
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
```

Stub. Verify the zod import path against the installed `astro` first, by checking that `node_modules/astro/zod.*` exists:

```ts
// src/content/schemas.ts (stub)
import { z } from 'astro/zod';
export const PRODUCT_SLUGS = ['sureway', 'slm', 'rptas', 'erp-supply-chain', 'hrdesk', 'progress', 'data-direct', 'flexhr'] as const;
export const site = z.any();
export const product = z.any();
export const job = z.any();
export const service = z.any();
export const client = z.any();
```

- [ ] **Step 2: Run it and confirm the five "rejects" tests fail on `expected true to be false`**

Run: `npx vitest run tests/unit/schemas.test.ts`.

- [ ] **Step 3: ⛔ GATE: paste the red output to John and wait for approval**

- [ ] **Step 4: Implement the schemas, the loader and `site.json`**

```ts
// src/content/schemas.ts
import { z } from 'astro/zod';

export const PRODUCT_SLUGS = ['sureway', 'slm', 'rptas', 'erp-supply-chain', 'hrdesk', 'progress', 'data-direct', 'flexhr'] as const;

export const site = z.object({
  company: z.literal('Information Managers, Inc.'),
  address: z.string().min(1),
  phones: z.array(z.string().min(1)).min(1),
  salesEmail: z.literal('sales@infomaninc.com'),
  careersEmail: z.literal('admin@infomaninc.com'),
  officialUrl: z.literal('https://www.infomaninc.com'),
});
export const product = z.object({
  slug: z.enum(PRODUCT_SLUGS),
  title: z.string().min(1),
  summary: z.string().min(1).max(200),
  hasPage: z.boolean(),
});
export const job = z.object({ title: z.string().min(1), group: z.enum(['Sales', 'ERP', 'Application Development', 'Trainee']) });
export const service = z.object({ title: z.string().min(1), summary: z.string().min(1) });
export const client = z.object({ name: z.string().min(1) });
```

```ts
// src/content/index.ts: parse at import, so bad content fails `astro build`
import { site, product, job, service, client } from './schemas';
import siteJson from './site.json';
import productsJson from './products.json';
import servicesJson from './services.json';
import clientsJson from './clients.json';
import jobsJson from './jobs.json';

export const siteInfo = site.parse(siteJson);
export const products = product.array().parse(productsJson);
export const services = service.array().parse(servicesJson);
export const clients = client.array().parse(clientsJson);
export const jobs = job.array().parse(jobsJson);
```

For `site.json`, take the address and phones from their Contact page, read live in the browser, as they're written there.

- [ ] **Step 5: Run it and confirm it passes**

Run `npx vitest run tests/unit/schemas.test.ts` and expect a PASS. Then run `npm run build` to confirm `site.json` parses.

- [ ] **Step 6: Commit**

```bash
git add src/content/
git commit -m "feat: zod content schemas and site contacts"
```

---

### Task 8: Guard specs: console, hosts, mobile, a11y, weight, links

These pass on a clean page. Each is proved falsifiable with a temporary violation that is then reverted.

**Files:**
- Test: `tests/e2e/{console,hosts,mobile,a11y,weight,links}.spec.ts`
- Temporarily modify: `src/pages/index.astro`

- [ ] **Step 1: Write the specs**

```ts
// tests/e2e/console.spec.ts
import { test, expect } from '@playwright/test';
import { routes } from './routes';

for (const route of routes) {
  test(`/${route} loads with no console errors or failed requests`, async ({ page }) => {
    const problems: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error') problems.push(`console: ${m.text()}`); });
    page.on('pageerror', (e) => problems.push(`pageerror: ${e.message}`));
    page.on('requestfailed', (r) => problems.push(`failed: ${r.url()}`));
    page.on('response', (r) => { if (r.status() >= 400) problems.push(`${r.status()}: ${r.url()}`); });
    await page.goto(route, { waitUntil: 'networkidle' });
    expect(problems).toEqual([]);
  });
}
```

```ts
// tests/e2e/hosts.spec.ts
import { test, expect } from '@playwright/test';
import { routes } from './routes';

for (const route of routes) {
  test(`/${route} requests nothing outside the site's own host`, async ({ page, baseURL }) => {
    const own = new URL(baseURL!).host;
    const foreign: string[] = [];
    page.on('request', (r) => {
      const u = new URL(r.url());
      if (u.protocol.startsWith('http') && u.host !== own) foreign.push(r.url());
    });
    await page.goto(route, { waitUntil: 'networkidle' });
    expect(foreign).toEqual([]);
  });
}
```

```ts
// tests/e2e/mobile.spec.ts
import { test, expect } from '@playwright/test';
import { routes } from './routes';

test.use({ viewport: { width: 375, height: 812 } });

for (const route of routes) {
  test(`/${route} has no sideways scroll at 375 px`, async ({ page }) => {
    await page.goto(route);
    const { sw, cw } = await page.evaluate(() => ({
      sw: document.documentElement.scrollWidth,
      cw: document.documentElement.clientWidth,
    }));
    expect(sw).toBeLessThanOrEqual(cw);
  });

  test(`/${route} tap targets are at least 44 × 44 px`, async ({ page }) => {
    await page.goto(route);
    const small = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('a, button, input, select, textarea, summary')]
        .filter((el) => !el.closest('p')) // inline links in running text are exempt (WCAG 2.5.8)
        .map((el) => ({ el, r: el.getBoundingClientRect() }))
        .filter(({ r }) => r.width > 0 && r.height > 0 && (r.width < 44 || r.height < 44))
        .map(({ el, r }) => `${el.tagName} "${el.textContent?.trim().slice(0, 30)}" ${Math.round(r.width)}x${Math.round(r.height)}`),
    );
    expect(small).toEqual([]);
  });
}
```

```ts
// tests/e2e/a11y.spec.ts
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { routes } from './routes';

for (const route of routes) {
  test(`/${route} has no serious or critical axe issues`, async ({ page }) => {
    await page.goto(route);
    const { violations } = await new AxeBuilder({ page }).analyze();
    const bad = violations
      .filter((v) => v.impact === 'serious' || v.impact === 'critical')
      .map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`);
    expect(bad).toEqual([]);
  });

  test(`/${route} has exactly one h1`, async ({ page }) => {
    await page.goto(route);
    await expect(page.locator('h1')).toHaveCount(1);
  });
}
```

```ts
// tests/e2e/weight.spec.ts
import { test, expect } from '@playwright/test';
import { routes } from './routes';

for (const route of routes) {
  const budget = route === '' ? 500_000 : 800_000;
  test(`/${route} transfers at most ${budget} bytes`, async ({ page }) => {
    const sizes: Promise<number>[] = [];
    page.on('response', (r) => sizes.push(r.body().then((b) => b.length, () => 0)));
    await page.goto(route, { waitUntil: 'networkidle' });
    const bytes = (await Promise.all(sizes)).reduce((a, b) => a + b, 0);
    console.log(`weight /${route}: ${bytes} bytes, ${sizes.length} requests`); // recorded in VALIDATION.md
    expect(bytes).toBeLessThanOrEqual(budget);
  });
}
```

```ts
// tests/e2e/links.spec.ts
import { test, expect } from '@playwright/test';
import { routes } from './routes';

for (const route of routes) {
  test(`/${route}: every internal link and asset returns 200`, async ({ page, request, baseURL }) => {
    await page.goto(route);
    const own = new URL(baseURL!).origin;
    const refs = await page.evaluate(() =>
      [...document.querySelectorAll('[href], [src]')].map((e) => (e as HTMLAnchorElement).href || (e as HTMLImageElement).src),
    );
    const internal = [...new Set(refs.filter((u) => u.startsWith(own)).map((u) => u.split('#')[0]))];
    const broken: string[] = [];
    for (const u of internal) {
      const s = (await request.get(u)).status();
      if (s !== 200) broken.push(`${s} ${u}`);
    }
    expect(broken).toEqual([]);
  });
}
```

- [ ] **Step 2: Add the temporary violations, one marked block in `index.astro`**

```astro
<!-- TEMP-RED: remove before commit -->
<div style="width:2000px">wide</div>
<img src="https://example.com/x.png" alt="" />
<a href={url('/does-not-exist')}>x</a>
<h1>second h1</h1>
<img src="data:image/png;base64,iVBORw0KGgo=" />
<div hidden>{'x'.repeat(600_000)}</div>
<!-- /TEMP-RED -->
```

Then run `npm run build`.

- [ ] **Step 3: Run the specs and confirm each fails on its assertion**

Run: `npx playwright test tests/e2e/console.spec.ts tests/e2e/hosts.spec.ts tests/e2e/mobile.spec.ts tests/e2e/a11y.spec.ts tests/e2e/weight.spec.ts tests/e2e/links.spec.ts`.

Expected:

| Spec | Fails because |
|---|---|
| console | a 404 for `/does-not-exist/`, and `example.com` failed |
| hosts | `example.com` is listed |
| mobile | `scrollWidth` 2000 is more than 375 |
| a11y | `image-alt` is critical, and the h1 count is 2 |
| weight | bytes are more than 500,000 |
| links | `404 …/does-not-exist/` |

- [ ] **Step 4: ⛔ GATE: paste the red output to John and wait for approval**

- [ ] **Step 5: Remove the TEMP-RED block and confirm it's gone**

Run `npm run build`, then `git diff --stat src/pages/index.astro`. Expect no `TEMP-RED` left in the file.

Some guards may still fail on the v0 page, for example tap targets or the h1. If so, note which. Task 9 onwards makes them pass.

- [ ] **Step 6: Commit the specs only**

```bash
git add tests/e2e/console.spec.ts tests/e2e/hosts.spec.ts tests/e2e/mobile.spec.ts tests/e2e/a11y.spec.ts tests/e2e/weight.spec.ts tests/e2e/links.spec.ts
git commit -m "test: console, host, mobile, a11y, weight and link guards"
```

---

### Task 9: Base layout, ConceptBanner and robots.txt (safeguards go green)

**Files:**
- Create: `src/layouts/Base.astro`, `src/components/ConceptBanner.astro`, `public/robots.txt`
- Modify: `src/pages/index.astro`, so it uses `<Base>`
- Test: `tests/e2e/safeguards.spec.ts`, already red since Task 4

**Interfaces:**
- Consumes: `siteInfo`, `url()`
- Produces: `<Base title="Page | Information Managers, Inc." description="…">`, which renders `<title>{title} (Concept)</title>`

- [ ] **Step 1: Confirm the red state is still the one John approved**

Run `npm run build`, then `npx playwright test tests/e2e/safeguards.spec.ts`, and expect the same 4 failures as Task 4.

- [ ] **Step 2: Implement**

```astro
---
// src/components/ConceptBanner.astro
import { siteInfo } from '../content';
---
<section class="concept-banner" aria-label="Concept notice">
  <p>Unofficial redesign concept by John Cedrick Siega. Not affiliated with or endorsed by Information Managers, Inc. Visit the official site: <a href={siteInfo.officialUrl}>infomaninc.com</a></p>
</section>
```

```astro
---
// src/layouts/Base.astro
import ConceptBanner from '../components/ConceptBanner.astro';
import '../styles/tokens.css';
import '../styles/global.css';
interface Props { title: string; description: string }
const { title, description } = Astro.props;
---
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="robots" content="noindex, nofollow" />
    <meta name="description" content={description} />
    <link rel="icon" href="data:," />
    <title>{`${title} (Concept)`}</title>
  </head>
  <body>
    <a class="skip-link" href="#main">Skip to content</a>
    <ConceptBanner />
    <slot name="header" />
    <main id="main"><slot /></main>
    <slot name="footer" />
  </body>
</html>
```

The header and footer slots are filled in Tasks 10 and 11, which then move into `Base`.

```text
# public/robots.txt
User-agent: *
Disallow: /
```

Wrap the v0 `index.astro` in `<Base title="Information Managers, Inc." description="…their own one-line description…">`.

- [ ] **Step 3: Run it and confirm the safeguards pass, with no regressions**

Run:
- `npm run build`
- `npx vitest run`
- `npx playwright test tests/e2e/safeguards.spec.ts tests/e2e/console.spec.ts tests/e2e/hosts.spec.ts`

Expected: all pass.

- [ ] **Step 4: Commit**

```bash
git add src/layouts/Base.astro src/components/ConceptBanner.astro public/robots.txt src/pages/index.astro
git commit -m "feat: base layout with concept banner, noindex and robots.txt"
```

---

### Task 10: Header and MobileNav

**Files:**
- Create: `src/lib/nav.ts`, `src/components/Header.astro`, `src/components/MobileNav.astro`
- Modify: `src/layouts/Base.astro`, which renders `<Header />` directly instead of a slot
- Test: `tests/e2e/nav.spec.ts`

**Interfaces:**
- Produces: `nav: { label: string; path: string }[]` in `src/lib/nav.ts`. Page tasks append to it.
- Markup contract:
  - `<nav aria-label="Main">`
  - `<button aria-expanded aria-controls="main-nav">Menu</button>`, which is hidden at ≥ 48em
  - The logo `<img alt="Information Managers, Inc.">` links to `url('/')`

- [ ] **Step 1: Write the failing test**

```ts
// tests/e2e/nav.spec.ts
import { test, expect } from '@playwright/test';
import { BASE } from '../../repo.config.mjs';

// Grows with each page task in Phase 3. The nav links only to pages that exist.
const EXPECTED_NAV = [BASE];

test('main navigation links to exactly the pages that exist', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('');
  const paths = await page.getByRole('navigation', { name: 'Main' }).getByRole('link')
    .evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).pathname));
  expect(paths).toEqual(EXPECTED_NAV);
});

test('desktop shows the navigation and no menu button', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('');
  await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Menu' })).toBeHidden();
});

test.describe('mobile menu at 375 px', () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test('starts closed, opens with Enter, and closes with Escape, returning focus to the button', async ({ page }) => {
    await page.goto('');
    const toggle = page.getByRole('button', { name: 'Menu' });
    const nav = page.getByRole('navigation', { name: 'Main' });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(nav).toBeHidden();
    await toggle.focus();
    await page.keyboard.press('Enter');
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(nav.getByRole('link').first()).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(nav).toBeHidden();
    await expect(toggle).toBeFocused();
  });

  test('opens and closes by tap', async ({ page }) => {
    await page.goto('');
    const toggle = page.getByRole('button', { name: 'Menu' });
    await toggle.click();
    await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
    await toggle.click();
    await expect(page.getByRole('navigation', { name: 'Main' })).toBeHidden();
  });
});

test('the logo is the real Infoman logo and links home', async ({ page }) => {
  await page.goto('');
  const logo = page.getByRole('banner').getByRole('img', { name: 'Information Managers, Inc.' });
  await expect(logo).toHaveAttribute('src', `${BASE}assets/infoman-brand/logo3.png`);
});
```

- [ ] **Step 2: Run it and confirm it fails on assertions**

Run `npm run build`, then `npx playwright test tests/e2e/nav.spec.ts`. Expected: the nav, the Menu button and the banner landmark aren't found.

- [ ] **Step 3: ⛔ GATE: paste the red output to John and wait for approval**

- [ ] **Step 4: Implement**

```ts
// src/lib/nav.ts
export const nav = [{ label: 'Home', path: '/' }];
```

```astro
---
// src/components/MobileNav.astro: the toggle only; Header owns the <nav>
---
<button class="menu-toggle" type="button" aria-expanded="false" aria-controls="main-nav">Menu</button>
<script>
  const btn = document.querySelector<HTMLButtonElement>('.menu-toggle')!;
  const nav = document.getElementById('main-nav')!;
  const set = (open: boolean) => { btn.setAttribute('aria-expanded', String(open)); nav.classList.toggle('is-open', open); };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { set(false); btn.focus(); }
  });
</script>
```

```astro
---
// src/components/Header.astro
import MobileNav from './MobileNav.astro';
import { nav } from '../lib/nav';
import { url } from '../lib/url';
const here = Astro.url.pathname;
---
<header class="site-header">
  <a class="brand" href={url('/')}><img src={url('/assets/infoman-brand/logo3.png')} alt="Information Managers, Inc." width="180" height="36" /></a>
  <MobileNav />
  <nav id="main-nav" class="site-nav" aria-label="Main">
    <ul>{nav.map((n) => <li><a href={url(n.path)} aria-current={here === url(n.path) ? 'page' : undefined}>{n.label}</a></li>)}</ul>
  </nav>
</header>
<style>
  @media (max-width: 47.99em) { .site-nav:not(.is-open) { display: none; } }
  @media (min-width: 48em) { .menu-toggle { display: none; } }
</style>
```

The visual styling comes from the approved v0 and its tokens.

- [ ] **Step 5: Run it and confirm it passes**

Run `npm run build`, then `npx playwright test tests/e2e/nav.spec.ts tests/e2e/safeguards.spec.ts tests/e2e/console.spec.ts tests/e2e/mobile.spec.ts`.

- [ ] **Step 6: Commit**

```bash
git add src/lib/nav.ts src/components/Header.astro src/components/MobileNav.astro src/layouts/Base.astro tests/e2e/nav.spec.ts
git commit -m "feat: header with keyboard-accessible mobile menu"
```

---

### Task 11: Footer (Phase 2 gate)

**Files:**
- Create: `src/components/Footer.astro`
- Modify: `src/layouts/Base.astro`
- Test: `tests/e2e/footer.spec.ts`

- [ ] **Step 1: Write the failing test**

Fill in `ADDRESS_START` from `site.json` before running. It's the first line of their address, copied by hand.

```ts
// tests/e2e/footer.spec.ts
import { test, expect } from '@playwright/test';
import { routes } from './routes';

const ADDRESS_START = '<first line of their address, copied by hand from site.json>';

for (const route of routes) {
  test(`/${route} footer shows how to reach Infoman and links to the official site`, async ({ page }) => {
    await page.goto(route);
    const footer = page.getByRole('contentinfo');
    await expect(footer).toContainText(ADDRESS_START);
    await expect(footer.locator('a[href^="tel:"]')).toHaveCount(2);
    await expect(footer.locator('a[href="mailto:sales@infomaninc.com"]')).toHaveCount(1);
    await expect(footer.locator('a[href="https://www.infomaninc.com"]')).toHaveCount(1);
  });
}
```

- [ ] **Step 2: Run it and confirm it fails, because the `contentinfo` landmark isn't found**

- [ ] **Step 3: ⛔ GATE: paste the red output to John and wait for approval**

- [ ] **Step 4: Implement `Footer.astro`**

The footer has:
- `<footer>`,
- the address,
- each phone as `<a href={'tel:+63' + digits}>` with the visible text exactly as on their site,
- the sales `mailto`,
- "Official site: infomaninc.com",
- "Content © Information Managers, Inc. Redesign concept by John Cedrick Siega." with no year.

Render it in `Base.astro`.

- [ ] **Step 5: Run the full suite, which is the Phase 2 gate**

Run `npm test`. Safeguards, nav, console and footer must pass. Note any other guard failures; they're fixed in Phase 3.

- [ ] **Step 6: Commit**

```bash
git add src/components/Footer.astro src/layouts/Base.astro tests/e2e/footer.spec.ts
git commit -m "feat: footer with contacts and official-site link"
```

---

# Phase 3: Option A pages

Each page task follows the same order:
1. Fetch its copy live in the browser and copy it by hand into JSON. Add its source URL to `brand-spec.md` under Content sources.
2. Write the test with values copied by hand.
3. Red, then ⛔ gate, then implement, then green, then commit.

### Task 12: Home with real copy

**Files:**
- Create: `src/components/ProductCard.astro`, `tests/unit/content.test.ts`, `tests/e2e/pages.spec.ts`
- Modify: `src/content/{products,services,clients}.json`, `src/pages/index.astro`

**Interfaces:**
- Produces: `<ProductCard product={p} />`, which renders `<article data-product={p.slug}>` with an `<h3>` title and the summary. It has no `<a>` while `hasPage` is false.

- [ ] **Step 1: Fetch and record the content**

Read the infomaninc.com homepage and the product menu. From them, take:
- the hero wording,
- the 8 product titles and summaries, each ≤ 200 characters and copied verbatim, or trimmed at a sentence boundary;
- the services;
- the client names shown on their site.

Write `products.json` in their menu order, with `hasPage: false`. Then write `services.json` and `clients.json`.

- [ ] **Step 2: Write the failing tests**

If their menu order differs from the order in the spec's contract, put their order in `ORDER`.

```ts
// tests/unit/content.test.ts
import { describe, it, expect } from 'vitest';
import { products, clients, services } from '../../src/content';

const ORDER = ['sureway', 'slm', 'rptas', 'erp-supply-chain', 'hrdesk', 'progress', 'data-direct', 'flexhr'];

describe('home content copied from infomaninc.com', () => {
  it('lists the 8 product lines in their menu order', () => expect(products.map((p) => p.slug)).toEqual(ORDER));
  it('has no product pages in option A', () => expect(products.filter((p) => p.hasPage)).toEqual([]));
  it('has at least one service and one client', () => {
    expect(services.length).toBeGreaterThan(0);
    expect(clients.length).toBeGreaterThan(0);
  });
});
```

`EXPECTED_CLIENTS` below is filled in from Step 1's fetch before the test is run. It's a hand-copied list, not an import of the JSON.

```ts
// tests/e2e/pages.spec.ts
import { test, expect } from '@playwright/test';

const ORDER = ['sureway', 'slm', 'rptas', 'erp-supply-chain', 'hrdesk', 'progress', 'data-direct', 'flexhr'];
const EXPECTED_CLIENTS: string[] = [/* names copied by hand in Step 1 */];

test.describe('Home', () => {
  test.beforeEach(async ({ page }) => { await page.goto(''); });

  test('hero says they distribute Progress and QAD software', async ({ page }) => {
    const hero = page.locator('[data-section="hero"]');
    await expect(hero).toContainText('Progress');
    await expect(hero).toContainText('QAD');
  });
  test('shows all 8 product lines in order', async ({ page }) => {
    const slugs = await page.locator('[data-section="products"] [data-product]').evaluateAll((els) => els.map((e) => e.getAttribute('data-product')));
    expect(slugs).toEqual(ORDER);
  });
  test('lists the clients named on their site', async ({ page }) => {
    await expect(page.locator('[data-section="clients"] [data-client]')).toHaveText(EXPECTED_CLIENTS);
  });
  test('has services and contact sections', async ({ page }) => {
    await expect(page.locator('[data-section="services"] h3').first()).toBeVisible();
    await expect(page.locator('[data-section="contact"] a[href="mailto:sales@infomaninc.com"]')).toBeVisible();
  });
});
```

- [ ] **Step 3: Run both and confirm they fail on assertions**

Run `npx vitest run tests/unit/content.test.ts`. Run `npm run build`, then `npx playwright test tests/e2e/pages.spec.ts`. Expected: the v0 placeholders have no `data-product` or `data-client`.

If the JSON is already filled in, the unit test may pass at this point. The e2e failures are the red evidence.

- [ ] **Step 4: ⛔ GATE: paste the red output to John and wait for approval**

- [ ] **Step 5: Implement**

Replace the v0 placeholders with real content from `src/content`. Mark each section with `data-section="hero|products|services|clients|contact"`, and render `ProductCard` for each product.

- [ ] **Step 6: Run `npm test` and confirm everything passes, including weight ≤ 500 KB on `/`**

- [ ] **Step 7: Commit**

```bash
git add src/content/products.json src/content/services.json src/content/clients.json src/components/ProductCard.astro src/pages/index.astro tests/unit/content.test.ts tests/e2e/pages.spec.ts docs/brand-spec.md
git commit -m "feat: homepage with real Infoman content"
```

---

### Task 13: Solutions index

**Files:**
- Create: `src/pages/solutions.astro`
- Modify: `src/lib/nav.ts`, `tests/e2e/nav.spec.ts`, `tests/e2e/pages.spec.ts`

- [ ] **Step 1: Write the failing tests**

In `nav.spec.ts`, set `const EXPECTED_NAV = [BASE, \`${BASE}solutions/\`];`.

Append to `pages.spec.ts`:

```ts
test.describe('Solutions', () => {
  test.beforeEach(async ({ page }) => { await page.goto('solutions/'); });
  test('has one h1 naming the page', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Solutions/);
  });
  test('lists all 8 product lines in order', async ({ page }) => {
    const slugs = await page.locator('[data-product]').evaluateAll((els) => els.map((e) => e.getAttribute('data-product')));
    expect(slugs).toEqual(ORDER);
  });
  test('product cards are not links until product pages exist', async ({ page }) => {
    await expect(page.locator('[data-product] a')).toHaveCount(0);
  });
});
```

- [ ] **Step 2: Run it and confirm it fails, with a 404 and the nav mismatch**

- [ ] **Step 3: ⛔ GATE: paste the red output to John and wait for approval**

- [ ] **Step 4: Implement**

- Write `solutions.astro` using `<Base>` and `ProductCard`.
- Append `{ label: 'Solutions', path: '/solutions' }` to `nav`. Use their nav label if it differs.

- [ ] **Step 5: Run `npm test` and confirm all of it passes**

- [ ] **Step 6: Commit**

```bash
git add src/pages/solutions.astro src/lib/nav.ts tests/e2e/nav.spec.ts tests/e2e/pages.spec.ts
git commit -m "feat: solutions index of the 8 product lines"
```

---

### Task 14: Careers

**Files:**
- Create: `src/pages/careers.astro`
- Modify: `src/content/jobs.json`, `src/lib/nav.ts`, `tests/e2e/nav.spec.ts`, `tests/e2e/pages.spec.ts`

- [ ] **Step 1: Fetch the openings into `jobs.json`**

Read their careers page. Record each opening with its group, in their order.

If their groups don't fit `Sales | ERP | Application Development | Trainee`, stop and tell John before changing the schema.

- [ ] **Step 2: Write the failing tests**

In `nav.spec.ts`, add `` `${BASE}careers/` `` to `EXPECTED_NAV` in their nav order.

Append to `pages.spec.ts`:

```ts
const EXPECTED_GROUPS: string[] = [/* group headings in their order, copied by hand in Step 1 */];
const EXPECTED_JOB_COUNT = 0; // replace with the hand count from their page in Step 1

test.describe('Careers', () => {
  test.beforeEach(async ({ page }) => { await page.goto('careers/'); });
  test('groups the openings the way their careers page does', async ({ page }) => {
    await expect(page.locator('main h2[data-group]')).toHaveText(EXPECTED_GROUPS);
  });
  test('lists every opening', async ({ page }) => {
    await expect(page.locator('[data-job]')).toHaveCount(EXPECTED_JOB_COUNT);
  });
  test('shows the apply address from their careers page', async ({ page }) => {
    await expect(page.locator('main a[href="mailto:admin@infomaninc.com"]')).toBeVisible();
  });
});
```

- [ ] **Step 3: Run it and confirm it fails, with a 404 and the nav mismatch**

- [ ] **Step 4: ⛔ GATE: paste the red output to John and wait for approval**

- [ ] **Step 5: Implement**

- Write `careers.astro`. It has one `<h2 data-group>` per group, in their order, and `<li data-job>` items. Job titles are plain text; job detail pages come in option C.
- Show the apply `mailto`.
- Append Careers to `nav`.

- [ ] **Step 6: Run `npm test` and confirm all of it passes**

- [ ] **Step 7: Commit**

```bash
git add src/pages/careers.astro src/content/jobs.json src/lib/nav.ts tests/e2e/nav.spec.ts tests/e2e/pages.spec.ts docs/brand-spec.md
git commit -m "feat: careers page with current openings"
```

---

### Task 15: Contact

**Files:**
- Create: `src/pages/contact.astro`
- Modify: `src/lib/nav.ts`, `tests/e2e/nav.spec.ts`, `tests/e2e/pages.spec.ts`

- [ ] **Step 1: Write the failing tests**

In `nav.spec.ts`, add `` `${BASE}contact/` `` to `EXPECTED_NAV`.

Append to `pages.spec.ts`:

```ts
test.describe('Contact', () => {
  test.beforeEach(async ({ page }) => { await page.goto('contact/'); });
  test('shows the address, both phone numbers and the sales email', async ({ page }) => {
    const main = page.getByRole('main');
    await expect(main).toContainText(ADDRESS_START);
    await expect(main.locator('a[href^="tel:"]')).toHaveCount(2);
    await expect(main.locator('a[href="mailto:sales@infomaninc.com"]')).toBeVisible();
  });
  test('links to the office in Google Maps instead of embedding a map', async ({ page }) => {
    await expect(page.getByRole('link', { name: /Google Maps/ }))
      .toHaveAttribute('href', /^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=/);
    await expect(page.locator('iframe')).toHaveCount(0);
  });
});
```

Copy `ADDRESS_START` into `pages.spec.ts` with the same hand-copied value as in `footer.spec.ts`.

- [ ] **Step 2: Run it and confirm it fails, with a 404 and the nav mismatch**

- [ ] **Step 3: ⛔ GATE: paste the red output to John and wait for approval**

- [ ] **Step 4: Implement**

- Write `contact.astro`, with the address in `<address>`.
- Make the phones `tel:` links and the sales address a `mailto:` link.
- Add "Open in Google Maps", with the `href` set to `'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(siteInfo.address)`.
- Append Contact to `nav`.

- [ ] **Step 5: Run `npm test` and confirm all of it passes**

- [ ] **Step 6: Commit**

```bash
git add src/pages/contact.astro src/lib/nav.ts tests/e2e/nav.spec.ts tests/e2e/pages.spec.ts
git commit -m "feat: contact page with maps link"
```

---

### Task 16: Lock the route set (Phase 3 gate)

**Files:**
- Modify: `tests/e2e/safeguards.spec.ts`

- [ ] **Step 1: Change the "home page is built" test to the exact set, so a missing page can't pass silently**

```ts
test('exactly the option A pages are built', () => {
  expect(routes).toEqual(['', 'careers/', 'contact/', 'solutions/']);
});
```

- [ ] **Step 2: Prove it can fail**

Temporarily rename `src/pages/careers.astro` to `_careers.astro`. Run `npm run build` and `npx playwright test tests/e2e/safeguards.spec.ts -g "exactly"`, and expect a FAIL. Paste the output.

Then rename the file back, rebuild, and expect a PASS.

- [ ] **Step 3: Run the full `npm test`**

Every unit and browser test must pass. Record the weight lines from the output for Task 17.

- [ ] **Step 4: Pre-delivery self-check and acceptance report**

Run the design skill's pre-delivery checklist. Write a short acceptance report in the format of `browser-acceptance.md` §7. Show John screenshots at 375 and 1280 of all four pages.

- [ ] **Step 5: Commit**

```bash
git add tests/e2e/safeguards.spec.ts
git commit -m "test: lock the option A route set"
```

---

# Phase 4: Deploy

### Task 17: README, VALIDATION and the decision log

**Files:**
- Create: `README.md`, `docs/VALIDATION.md`
- Modify: `docs/DECISION_LOG.md`

- [ ] **Step 1: Write `README.md`**

The README covers:
- **Concept notice:** the banner text, word for word.
- **Purpose:** a concept and portfolio piece.
- **Live URL:** `https://johnsiega.github.io/infoman-redesign-concept/`.
- **Official site:** a link to it.
- **Running it:** `npm ci`, `npm run dev`, `npm test`.
- **Take-down note:** "If Information Managers, Inc. asks, this site comes down the same day."

The README must not mention any private notes or folders.

- [ ] **Step 2: Write `docs/VALIDATION.md`**

Make a before-and-after table:
- The "before" column uses only the public baseline in `DEVELOPMENT_PROCESS.md` §9: about 4.8 MB and about 80 requests on the homepage, 8+ console errors, 3 of 12 pages scrolling sideways at 375 px, and missing h1 and alt text.
- The "after" column uses Task 16's weight output and test results.

State that `robots.txt` is ignored on a project path, and that `noindex` is the guard that actually works.

- [ ] **Step 3: Append to `DECISION_LOG.md`**

Add the 2026-12-10 entries for:
- loading content through a plain zod module instead of `content.config.ts`, with the reason;
- the repo name and base path.

- [ ] **Step 4: Commit**

```bash
git add README.md docs/VALIDATION.md docs/DECISION_LOG.md
git commit -m "docs: README concept notice, validation numbers, decisions"
```

---

### Task 18: GitHub Actions workflow

**Files:**
- Create: `.github/workflows/deploy.yml`

- [ ] **Step 1: Write the workflow**

First check the current major versions of `actions/checkout`, `actions/setup-node`, `withastro/action` and `actions/deploy-pages` on their GitHub pages.

```yaml
name: Test and deploy to GitHub Pages
on:
  push: { branches: [main] }
  workflow_dispatch:
permissions:
  contents: read
  pages: write
  id-token: write
concurrency: { group: pages, cancel-in-progress: false }

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: docs/private must never be tracked
        run: test -z "$(git ls-files docs/private)"
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: npm }
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: npm run build
      - run: npm run test:unit
      - run: npm run test:e2e

  build:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: withastro/action@v4

  deploy:
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - id: deployment
        uses: actions/deploy-pages@v4
```

- [ ] **Step 2: Check it locally as far as possible**

Run `npm run check:private` and expect exit code 0. Run `npm test` for a full green run.

- [ ] **Step 3: Commit**

```bash
git add .github/workflows/deploy.yml
git commit -m "ci: test, build and deploy to GitHub Pages"
```

---

### Task 19: Create the repo, push and enable Pages (three separate asks)

- [ ] **Step 1: ⛔ ASK John: "Create the public GitHub repo johnsiega/infoman-redesign-concept?"**

On yes, run: `gh repo create johnsiega/infoman-redesign-concept --public --description "Unofficial redesign concept of infomaninc.com (not affiliated)" --source . --remote origin`

- [ ] **Step 2: ⛔ ASK John: "Push main to it?"**

Before asking, run `npm run check:private` and `git log --stat` and check that `docs/private` appears nowhere.

On yes, run: `git push -u origin main`

- [ ] **Step 3: ⛔ ASK John: "Enable GitHub Pages with the Actions source?"**

On yes, run: `gh api -X POST repos/johnsiega/infoman-redesign-concept/pages -f build_type=workflow`

Then run `gh workflow run deploy.yml`, or rely on the first push's run if Pages was enabled before that run reached deploy.

- [ ] **Step 4: Watch the run once and confirm test, build and deploy are all green**

Run `gh run watch`. If a step fails, use superpowers:systematic-debugging, fix it, and ask again before pushing.

---

### Task 20: Verify on the live URL (Phase 4 gate)

- [ ] **Step 1: Run the suite against the live site**

```powershell
$env:LIVE_URL = "https://johnsiega.github.io/infoman-redesign-concept/"; npx playwright test tests/e2e/safeguards.spec.ts tests/e2e/links.spec.ts tests/e2e/hosts.spec.ts tests/e2e/console.spec.ts tests/e2e/nav.spec.ts
```

Expected: all pass. `robots.txt` returns 200 at the project path.

- [ ] **Step 2: Manual check in the built-in browser**

Check the banner, the `(Concept)` title and `noindex` on all four pages at 375 and 1280.

- [ ] **Step 3: Tick the "Tonight" checklist in `DEVELOPMENT_PROCESS.md` §10, then commit**

Each tick must have evidence behind it.

```bash
git add docs/DEVELOPMENT_PROCESS.md
git commit -m "docs: option A complete and verified live"
```

Pushing this commit is a new push, so ask John first.
