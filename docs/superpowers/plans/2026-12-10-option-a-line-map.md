# Infoman Redesign Concept, Option A: Line Map build plan (Tasks 6–23)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task by task. Steps use checkbox (`- [ ]`) syntax for tracking.
>
> **Project override:** inline execution only, with no subagents, because every task has a human approval gate.
>
> **Starting a new chat:** say *"Use superpowers:executing-plans on `docs/superpowers/plans/2026-12-10-option-a-line-map.md`, starting at Task 6."* This file is self-contained. Don't follow the older plan, `2026-12-10-option-a-phases-0-4.md`; it is superseded from its Task 6 on.

**Goal:** Build and deploy the four-page concept of infomaninc.com (Home, Solutions, Careers and Contact) in the approved **Line Map journey** design, on GitHub Pages. Every safeguard must be live from the first deploy.

**Design source of truth:**
- `docs/superpowers/specs/2026-12-10-line-map-journey-design.md` (the spec).
- The mockup, `design/drafts/line-map/*.html` with `style.css` and `menu.js`. Port the mockup's markup and CSS; don't redesign.

**Architecture:**
- The content is hand-copied JSON, validated by zod at build time.
- One `Base` layout carries the safeguards: the banner, the "(Concept)" title, `noindex`, and the official-site link.
- Every internal URL goes through `url()`, so it carries the GitHub Pages base path.
- The homepage train is CSS only: `position: sticky` plus `overflow: clip` (spec §3).
- Vitest covers pure logic and scans the built output.
- Playwright and axe run against `astro preview` at the base path, in Chromium, Firefox and WebKit.

**Tech stack:**
- Astro 7.3.8, static output.
- Hand-written CSS with custom properties.
- zod, via `astro/zod`.
- `@fontsource-variable/archivo` 5.3.1 (wdth axis) and `@fontsource-variable/hanken-grotesk` 5.3.1.
- Vitest 5.x.
- `@playwright/test` 1.65.x with `@axe-core/playwright`.
- GitHub Actions.

## State at hand-off (2026-12-10)

**Committed:**

| Commit | Task |
|---|---|
| `9f6019c` | Task 1, scaffold |
| `6a9969c` | Task 2, `url()` |
| `ec23a98` | Task 3, built-links scan |
| `4e30cbd` | Task 4, safeguard specs (red until Task 10) |
| `b640e08` | Task 5, the Design Read and brand spec |

**Then:**
- the navy v0, kept as a record and replaced in Task 6;
- the design drafts and the Line Map mockup;
- the spec;
- this plan.

**Local tools:**
- Node 22.18.0. That's why Astro stays on 7.3.x, because 7.4 needs Node ≥ 22.23.4.
- Playwright Chromium 1255 is installed. Firefox and WebKit are not; Task 9 asks first.
- Python with Pillow 12.1.1 is available, for resizing art in Task 15.

**Ports:**

| Port | Use | Command |
|---|---|---|
| 4321 | Playwright's `astro preview`. Never start anything else on it. | (started by Playwright) |
| 4322 | Dev server for John's local reviews | `npm run dev -- --port 4322`, URL `http://localhost:4322/infoman-redesign-concept/` |
| 4323 | Static server for the mockup and drafts, bound to localhost only. Run it from the repo root, because the mockup's logo path only resolves from there. | `python -m http.server 4323 --bind 127.0.0.1`, mockup at `http://127.0.0.1:4323/design/drafts/line-map/home.html` |

Before starting a server, check whether one is already running on that port. Start servers in a terminal tab and leave them running.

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
- **No third-party hosts at runtime:** no Google Fonts, no embedded map, no CDN. Fonts are self-hosted from `@fontsource-variable`. The mockup uses Google Fonts; the build must not.
- **No icon request:** `<link rel="icon" href="data:,">` prevents a 404 on `/favicon.ico`.

**Content and assets:**
- **Real content only.** Use the texts in spec §6, which were read live on 2026-12-10. Re-check a live page only if something looks wrong, and never invent copy, stats, testimonials, dates or client names.
- **Logo:** `public/assets/infoman-brand/logo3.png`, byte-identical. It's served with a plain `<img>`, never through `astro:assets` or `<Image>`.
- **Navigation:** links only to pages that exist. Home's hero buttons are in-page anchors (`#offer`, `#contact-us`).

**Private material:**
- `docs/private/` is gitignored. It must never be committed, quoted in commits, or mentioned in the README.
- This plan never opens it.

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
- install anything outside the project, such as Playwright browsers in `%LOCALAPPDATA%` or pip packages,
- spend Blueprint Studio credits.

**Commits:**
- Local commits are covered by John's approval of this plan.
- Always `git add` explicit paths. Never use `git add .` or `-A`.
- Run `npm run check:private` before every commit.
- End every message with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`, or the attribution line the current session gives.

**⛔ LOCAL REVIEW gates (John's explicit request).** After every visual milestone, John looks at the real thing in his own browser before anything is committed. He uses **Firefox**. Each gate goes like this:
1. Make sure the dev server is running on port 4322 (see the ports table).
2. Give John the exact URL, for example `http://localhost:4322/infoman-redesign-concept/solutions/`. Ask him to check it at full width and in Firefox's responsive mode (Ctrl+Shift+M) at 375 × 812.
3. List in one or two lines what changed and what to look at.
4. **Wait.** Apply any changes he asks for, re-run that task's tests, and show him again. Commit only after he approves.

## Notes for John

- **robots.txt doesn't protect a project site.** Crawlers only read `robots.txt` at the host root (`johnsiega.github.io/robots.txt`), so `/<repo>/robots.txt` is ignored. We still ship and test it because it's on the never-cut list. The guard that actually works is `noindex, nofollow`, and the README and `VALIDATION.md` must not overclaim `robots.txt`.
- **Content is loaded from a plain module.** It's parsed by `src/content/index.ts` with zod, not Astro's `content.config.ts`. A plain module still fails the build on bad content, and Vitest can import it. This gets logged in `DECISION_LOG.md` (Task 20).
- **Repo:** `johnsiega/infoman-redesign-concept`, with base path `/infoman-redesign-concept/`, set once in `repo.config.mjs`.
- **Fonts are about 125 KB** (Archivo wdth latin 90,104 bytes, Hanken latin 34,704 bytes). That's a little over the 120 KB line set in chat, but John confirmed keeping Archivo on 2026-12-10, because the hero depends on the width axis (spec §4). Don't swap it. The homepage budget still has plenty of room.

## File Map

| File | Responsibility |
|---|---|
| `repo.config.mjs` | The only place that holds the GitHub user and repo name. Exports `SITE` and `BASE`. |
| `astro.config.mjs` | `site`, `base`, `trailingSlash: 'always'` |
| `playwright.config.ts` | `baseURL` at the base path. Three browser projects (Task 9). Uses `LIVE_URL` when it's set. |
| `src/lib/url.ts` | `url(path, base?)`, the base-path helper |
| `src/lib/tel.ts` | `tel(display)`: turns `(632) 8 843-1786` into `tel:+63288431786` (Task 12) |
| `src/lib/nav.ts` | Nav items. A page is added only once it exists. |
| `src/content/schemas.ts` | zod schemas, `PRODUCT_SLUGS` and the `Product` type |
| `src/content/index.ts` | Parses the JSON at import, so bad content fails the build |
| `src/content/{site,products,services,clients,jobs}.json` | Copy from spec §6 |
| `src/styles/tokens.css` | `:root` tokens, ported from the mockup |
| `src/styles/global.css` | Every other rule from `design/drafts/line-map/style.css` |
| `src/layouts/Base.astro` | Fonts, head safeguards, banner, header, main, footer |
| `src/components/ConceptBanner.astro`, `Header.astro`, `MobileNav.astro`, `Footer.astro` | The shell |
| `src/components/Station.astro` | One `<li class="station" data-product>`, used by Home and Solutions |
| `src/pages/{index,solutions,careers,contact}.astro` | The four pages |
| `public/robots.txt`, `public/assets/infoman-brand/logo3.png` | Static files |
| `public/assets/concept-art/*.png` | The 9 AI-generated pictograms (Task 15) |
| `tests/unit/{url,built-links,schemas,content,tel}.test.ts` | Unit tests and the scan of `dist/` |
| `tests/e2e/routes.ts` | Lists the built routes from `dist/` |
| `tests/e2e/{safeguards,console,hosts,mobile,a11y,weight,links,nav,footer,pages,train}.spec.ts` | Browser suite |
| `.github/workflows/deploy.yml` | Test, then build, then deploy |
| `docs/brand-spec.md`, `docs/VALIDATION.md`, `docs/DECISION_LOG.md`, `README.md` | Docs |

---

# Phase 1: Design system (v1)

### Task 6: Line Map v1 (tokens, fonts and the hero)

This replaces the navy v0 with the approved direction. There's no test-first step here; this is the design-system checkpoint. The guards come in Task 8.

**Files:**
- Modify: `package.json` and `package-lock.json` (swap the fonts), `src/styles/tokens.css`, `src/styles/global.css`, `src/pages/index.astro`, `docs/brand-spec.md`

**Interfaces:**
- Produces:
  - the tokens: `--ink`, `--ink-2`, `--rule`, `--line-ahead`, `--ground`, `--green`, `--blue`, `--blue-strong`, `--font-display`, `--font-sans`, `--container`, `--gutter`, `--track-w`, `--line-w`, `--dot`, `--train`, `--tap`;
  - every class used in the mockup.
- Later tasks use only these.

- [ ] **Step 1: Swap the fonts (project-local installs, no ask needed)**

```bash
npm uninstall @fontsource-variable/noto-sans
npm install @fontsource-variable/archivo@^5.3.1 @fontsource-variable/hanken-grotesk@^5.3.1
ls -l node_modules/@fontsource-variable/archivo/wdth.css node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2 node_modules/@fontsource-variable/hanken-grotesk/files/hanken-grotesk-latin-wght-normal.woff2
```

**Expected:** `wdth.css` exists, the Archivo latin wdth file is about 90 KB, and the Hanken latin wght file is about 35 KB.
- The `@font-face` family names are `'Archivo Variable'` (with `font-stretch: 62% 125%`) and `'Hanken Grotesk Variable'`.
- **If `wdth.css` is missing, stop and tell John.** Without it, `font-stretch: 62%` silently does nothing.

- [ ] **Step 2: Write `src/styles/tokens.css`**

```css
/* Line Map tokens. Source: spec §4 and design/drafts/line-map/style.css */
:root {
  --ink: #111111;
  --ink-2: #5e5e5e;          /* 6.48:1 on white */
  --rule: #e2e2e2;
  --line-ahead: #cfcfcf;
  --ground: #ffffff;
  --green: #0ec20e;          /* black text only (7.86:1); never text on white (2.4:1) */
  --blue: #005eb8;           /* 6.38:1 on white; links, SOLUTION block */
  --blue-strong: #004a91;

  --font-display: 'Archivo Variable', 'Arial Narrow', sans-serif;
  --font-sans: 'Hanken Grotesk Variable', 'Helvetica Neue', Arial, sans-serif;

  --container: 76rem;
  --gutter: 1rem;
  --track-w: 48px;
  --line-w: 8px;
  --dot: 18px;
  --train: 36px;
  --tap: 44px;
}
@media (min-width: 48em) {
  :root { --gutter: 2rem; --track-w: 88px; --line-w: 10px; --dot: 22px; --train: 52px; }
}
```

- [ ] **Step 3: Write `src/styles/global.css` from the mockup, leaving out the two sticky rules (Task 14 adds them, test first)**

```bash
python - <<'EOF'
src = open('design/drafts/line-map/style.css', encoding='utf-8').read()
body = src[src.index('*, *::before, *::after'):]
a = '.trail { position: sticky; top: 50vh; height: 0; z-index: 1; }'
b = '.train { position: sticky; top: calc(50vh - var(--train) / 2); width:'
assert body.count(a) == 1 and body.count(b) == 1
body = body.replace(a, '.trail { height: 0; z-index: 1; } /* Task 14: sticky */')
body = body.replace(b, '.train { /* Task 14: sticky */ width:')
assert body.count('position: sticky;') == 0
open('src/styles/global.css', 'w', encoding='utf-8', newline='\n').write('/* Ported from design/drafts/line-map/style.css (spec: docs/superpowers/specs/2026-12-10-line-map-journey-design.md) */\n' + body)
print('ok')
EOF
```

- [ ] **Step 4: Replace `src/pages/index.astro` with v1: the shell inline, the hero, and a placeholder for the line**

Tasks 10–12 move the shell into components. Task 13 replaces the placeholder with the journey.

```astro
---
import '@fontsource-variable/archivo/wdth.css';
import '@fontsource-variable/hanken-grotesk/wght.css';
import '../styles/tokens.css';
import '../styles/global.css';
import { url } from '../lib/url';
---
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <link rel="icon" href="data:," />
    <title>stub</title>
  </head>
  <body>
    <a class="skip-link" href="#main">Skip to content</a>
    <section class="concept-banner" aria-label="Concept notice">
      <p class="container">Unofficial redesign concept by John Cedrick Siega. Not affiliated with or endorsed by Information Managers, Inc. Visit the official site: <a href="https://www.infomaninc.com">infomaninc.com</a></p>
    </section>
    <header class="site-header">
      <div class="container masthead">
        <a class="brand" href={url('/')}><img src={url('/assets/infoman-brand/logo3.png')} alt="Information Managers, Inc." width="180" height="36" /></a>
        <p class="masthead__tag">Progress and QAD<br />software distributor</p>
        <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="main-nav">Menu</button>
      </div>
      <nav id="main-nav" class="sign" aria-label="Main">
        <ul class="container"><li><a href={url('/')} aria-current="page">Home</a></li></ul>
      </nav>
    </header>
    <main id="main">
      <section class="hero" data-section="hero">
        <div class="container hero__grid">
          <div>
            <p class="kicker">Information Managers, Inc.</p>
            <h1 class="cover"><span>Your</span> <span class="block block--green">Total</span> <span class="block block--blue">Solution</span> <span>Provider.</span></h1>
          </div>
          <div>
            <p class="hero__lead">Infoman or Information Managers Inc., is the Philippines Progress and QAD Software Distributor.</p>
            <p class="hero__body">For more than 25 years, INFOMAN has established a strong track record in serving the automation needs of more than 200 clients in the Philippines, including those in banking, insurance, retail, manufacturing, distribution, construction, education and government.</p>
            <div class="actions"><a class="btn btn--primary" href="#offer">See our solutions</a><a class="btn btn--secondary" href="#contact-us">Contact sales</a></div>
          </div>
        </div>
      </section>
      <div class="container" style="padding-block: 3rem">
        <p class="placeholder" style="min-height: 8rem">[the line: 8 stations, interchange, clients, terminus (Task 13)]</p>
      </div>
    </main>
    <script>
      const btn = document.querySelector<HTMLButtonElement>('.menu-toggle')!;
      const nav = document.getElementById('main-nav')!;
      const set = (open: boolean) => { btn.setAttribute('aria-expanded', String(open)); nav.classList.toggle('is-open', open); };
      btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { set(false); btn.focus(); }
      });
    </script>
  </body>
</html>
```

The title stays `stub` and there's no `noindex` yet, on purpose. Those are what make `safeguards.spec.ts` red, and Task 10 turns it green.

The `#offer` and `#contact-us` targets arrive in Task 13. Until then the buttons are no-ops on the same page, so `links.spec` still sees a 200.

Then update `docs/brand-spec.md`:
- replace its token table, typography and motion sections with spec §4;
- set its status line to "Line Map journey, approved 2026-12-10, see `docs/superpowers/specs/2026-12-10-line-map-journey-design.md`";
- keep its logo and asset rows unchanged.

- [ ] **Step 5: Self-check**

Run:

```bash
npm run build
npx vitest run
```

Expected: the build succeeds and the 12 unit tests pass (`url` and `built-links`).

Then check that only latin font files are requested: open the dev server in the built-in browser and list `performance.getEntriesByType('resource')` for `.woff2`. Expect exactly 2 files.

- [ ] **Step 6: ⛔ LOCAL REVIEW: John checks v1 at `http://localhost:4322/infoman-redesign-concept/`**

Things to point out:
- the hero should match the mockup's hero;
- the fonts are now self-hosted;
- the line below is a placeholder until Task 13.

Wait for approval.

- [ ] **Step 7: Commit**

```bash
npm run check:private
git add package.json package-lock.json src/styles/tokens.css src/styles/global.css src/pages/index.astro docs/brand-spec.md
git commit -m "feat: Line Map v1 tokens, self-hosted fonts and hero"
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

const goodProduct = { slug: 'slm', title: 'Lending', productName: 'SLM', summary: 'From their copy.', hasPage: false };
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

- [ ] **Step 2: Run it and confirm the six "rejects" tests fail on `expected true to be false`**

Run: `npx vitest run tests/unit/schemas.test.ts`.

- [ ] **Step 3: ⛔ GATE: paste the red output to John and wait for approval**

- [ ] **Step 4: Implement the schemas, the loader and `site.json`**

```ts
// src/content/schemas.ts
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
  hasPage: z.boolean(),
});
export const job = z.object({ title: z.string().min(1), group: z.enum(['Sales', 'ERP', 'Application Development', 'Trainee']) });
export const service = z.object({ title: z.string().min(1), summary: z.string().min(1) });
export const client = z.object({ name: z.string().min(1) });
export type Product = z.infer<typeof product>;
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

Write `src/content/site.json` from spec §6:

```json
{
  "company": "Information Managers, Inc.",
  "description": "Infoman or Information Managers Inc., is the Philippines Progress and QAD Software Distributor.",
  "address": "Suite 704 State Condominium 1, 186 Salcedo St. Legazpi Village, Makati City, Metro Manila 1229, Philippines",
  "phones": ["(632) 8 843-1786", "(632) 8 843-6581"],
  "salesEmail": "sales@infomaninc.com",
  "careersEmail": "admin@infomaninc.com",
  "officialUrl": "https://www.infomaninc.com"
}
```

- [ ] **Step 5: Run it and confirm it passes**

Run `npx vitest run tests/unit/schemas.test.ts` and expect a PASS. Then run `npm run build` to confirm `site.json` parses.

- [ ] **Step 6: Commit**

```bash
npm run check:private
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

Some guards may still fail on the v1 page, for example tap targets or the h1. If so, note which. Task 10 onwards makes them pass.

- [ ] **Step 6: Commit the specs only**

```bash
npm run check:private
git add tests/e2e/console.spec.ts tests/e2e/hosts.spec.ts tests/e2e/mobile.spec.ts tests/e2e/a11y.spec.ts tests/e2e/weight.spec.ts tests/e2e/links.spec.ts
git commit -m "test: console, host, mobile, a11y, weight and link guards"
```

---

### Task 9: Run the browser suite in Chromium, Firefox and WebKit

John uses Firefox, and the train has to work the same in every engine. This task puts every later browser test in all three, except the four tests whose result doesn't depend on the engine.

**Files:**
- Modify: `playwright.config.ts`

- [ ] **Step 1: ⛔ ASK John before installing**

Ask: *"Install Playwright's Firefox and WebKit browsers into %LOCALAPPDATA%\ms-playwright (roughly 200 MB, outside the project)?"*

On a yes, run:

```bash
npx playwright install firefox webkit
```

If he says no, stop this task and leave the config as it is. Tell him the Firefox claim will only be checked by hand.

- [ ] **Step 2: Replace `playwright.config.ts`**

```ts
import { defineConfig, devices } from '@playwright/test';
import { BASE } from './repo.config.mjs';

const local = `http://localhost:4321${BASE}`;
const live = process.env.LIVE_URL; // e.g. https://johnsiega.github.io/infoman-redesign-concept/

// These results don't depend on the engine, so they run in Chromium only.
const chromiumOnly = /(a11y|weight|links|hosts)\.spec\.ts$/;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: live ?? local },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] }, testIgnore: chromiumOnly },
    { name: 'webkit', use: { ...devices['Desktop Safari'] }, testIgnore: chromiumOnly },
  ],
  // url points at the base path, because the root 404s on a project site and would never count as ready
  webServer: live ? undefined : { command: 'npm run preview', url: local, reuseExistingServer: !process.env.CI },
});
```

`test.use({ viewport })` in a spec still overrides the device's viewport, so `mobile.spec` and `nav.spec` keep their 375 × 812 runs.

- [ ] **Step 3: Verify the split**

Run:

```bash
npm run build
npx playwright test --list
npx playwright test tests/e2e/console.spec.ts tests/e2e/mobile.spec.ts
```

Expected:
- `--list` shows `[firefox]` and `[webkit]` entries for `console` and `mobile`, and **no** `[firefox]` or `[webkit]` entries for `a11y`, `weight`, `links` or `hosts`.
- `console` and `mobile` behave the same in all three browsers.
- If WebKit fails to launch on Windows, paste the error to John. Then decide with him whether to keep only chromium and firefox.

- [ ] **Step 4: Commit**

```bash
npm run check:private
git add playwright.config.ts
git commit -m "test: run the browser suite in Chromium, Firefox and WebKit"
```

---

### Task 10: Base layout, ConceptBanner and robots.txt (safeguards go green)

**Files:**
- Create: `src/layouts/Base.astro`, `src/components/ConceptBanner.astro`, `public/robots.txt`
- Modify: `src/pages/index.astro`, so it uses `<Base>`
- Test: `tests/e2e/safeguards.spec.ts`, already red since Task 4

**Interfaces:**
- Consumes: `siteInfo`, `url()`
- Produces: `<Base title="Page | Information Managers, Inc." description="…">`, which renders `<title>{title} (Concept)</title>`

- [ ] **Step 1: Confirm the red state is still the one John approved**

Run `npm run build`, then `npx playwright test tests/e2e/safeguards.spec.ts`, and expect 3 failures in each of the three browsers: the title is `stub`, the robots meta is missing, and `robots.txt` returns 404. The banner test already passes, because v1 renders the banner inline. Task 4's fourth failure is gone, which is expected.

- [ ] **Step 2: Implement**

```astro
---
// src/components/ConceptBanner.astro
import { siteInfo } from '../content';
---
<section class="concept-banner" aria-label="Concept notice">
  <p class="container">Unofficial redesign concept by John Cedrick Siega. Not affiliated with or endorsed by Information Managers, Inc. Visit the official site: <a href={siteInfo.officialUrl}>infomaninc.com</a></p>
</section>
```

```astro
---
// src/layouts/Base.astro
import ConceptBanner from '../components/ConceptBanner.astro';
import '@fontsource-variable/archivo/wdth.css';
import '@fontsource-variable/hanken-grotesk/wght.css';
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

Tasks 11 and 12 replace the header and footer slots with components rendered directly in `Base`.

```text
# public/robots.txt
User-agent: *
Disallow: /
```

Wrap the v1 `index.astro` in `<Base title="Information Managers, Inc." description={siteInfo.description}>`, importing `siteInfo` from `../content`. Remove what `Base` now provides: its own `<html>`, `<head>`, the font and CSS imports, the skip link and the concept banner. Also delete its inline `<header>…</header>` and the menu `<script>`. The header comes back as a component in Task 11, test first. Until then the page has no nav, which is expected, and it keeps Task 11's red run honest.

- [ ] **Step 3: Run it and confirm the safeguards pass, with no regressions**

Run:
- `npm run build`
- `npx vitest run`
- `npx playwright test tests/e2e/safeguards.spec.ts tests/e2e/console.spec.ts tests/e2e/hosts.spec.ts`

Expected: all pass.

- [ ] **Step 4: Commit**

```bash
npm run check:private
git add src/layouts/Base.astro src/components/ConceptBanner.astro public/robots.txt src/pages/index.astro
git commit -m "feat: base layout with concept banner, noindex and robots.txt"
```

---

### Task 11: Header and MobileNav

**Files:**
- Create: `src/lib/nav.ts`, `src/components/Header.astro`, `src/components/MobileNav.astro`
- Modify: `src/layouts/Base.astro`, which renders `<Header />` directly instead of a slot
- Test: `tests/e2e/nav.spec.ts`

**Interfaces:**
- Produces: `nav: { label: string; path: string }[]` in `src/lib/nav.ts`. Page tasks append to it.
- Markup contract:
  - `<nav id="main-nav" class="sign" aria-label="Main">`, the green sign bar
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
// src/components/Header.astro: masthead plus the green sign bar (mockup: design/drafts/line-map/home.html)
import MobileNav from './MobileNav.astro';
import { nav } from '../lib/nav';
import { url } from '../lib/url';
const here = Astro.url.pathname;
---
<header class="site-header">
  <div class="container masthead">
    <a class="brand" href={url('/')}><img src={url('/assets/infoman-brand/logo3.png')} alt="Information Managers, Inc." width="180" height="36" /></a>
    <p class="masthead__tag">Progress and QAD<br />software distributor</p>
    <MobileNav />
  </div>
  <nav id="main-nav" class="sign" aria-label="Main">
    <ul class="container">{nav.map((n) => <li><a href={url(n.path)} aria-current={here === url(n.path) ? 'page' : undefined}>{n.label}</a></li>)}</ul>
  </nav>
</header>
```

There's no `<style>` block. The rules are already in `global.css` (`.masthead`, `.brand`, `.masthead__tag`, `.menu-toggle`, `.sign`, with the phone collapse at `max-width: 47.99em`), ported from the mockup in Task 6. Remove the header slot from `Base`, which now renders `<Header />`.

- [ ] **Step 5: Run it and confirm it passes**

Run `npm run build`, then `npx playwright test tests/e2e/nav.spec.ts tests/e2e/safeguards.spec.ts tests/e2e/console.spec.ts tests/e2e/mobile.spec.ts`.

- [ ] **Step 6: Commit**

```bash
npm run check:private
git add src/lib/nav.ts src/components/Header.astro src/components/MobileNav.astro src/layouts/Base.astro tests/e2e/nav.spec.ts
git commit -m "feat: header with keyboard-accessible mobile menu"
```

---

### Task 12: Footer (Phase 2 gate)

**Files:**
- Create: `src/components/Footer.astro`, `src/lib/tel.ts`
- Modify: `src/layouts/Base.astro`
- Test: `tests/e2e/footer.spec.ts`, `tests/unit/tel.test.ts`

- [ ] **Step 1: Write the failing test**

`ADDRESS_START` is the start of their address, copied by hand from their Contact page (spec §6). Also write the `tel()` helper's test, with a stub that returns `''`:

```ts
// tests/unit/tel.test.ts
import { it, expect } from 'vitest';
import { tel } from '../../src/lib/tel';

it('turns their display number into an international tel: link', () => {
  expect(tel('(632) 8 843-1786')).toBe('tel:+63288431786');
});
```

```ts
// src/lib/tel.ts (stub)
export const tel = (_display: string) => '';
```

```ts
// tests/e2e/footer.spec.ts
import { test, expect } from '@playwright/test';
import { routes } from './routes';

const ADDRESS_START = 'Suite 704 State Condominium 1';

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

- [ ] **Step 2: Run both and confirm they fail: the `contentinfo` landmark isn't found, and `tel` returns `''`**

- [ ] **Step 3: ⛔ GATE: paste the red output to John and wait for approval**

- [ ] **Step 4: Implement `tel.ts` and `Footer.astro`**

```ts
// src/lib/tel.ts
/** "(632) 8 843-1786" → "tel:+63288431786" (their numbers already start with the 63 country code). */
export const tel = (display: string) => 'tel:+' + display.replace(/\D/g, '');
```

Port the footer markup from the mockup's `<footer class="site-footer">`.

The footer has:
- `<footer>`,
- the address,
- each phone as `<a class="tap" href={tel(p)}>`, with the visible text exactly as on their site,
- the sales `mailto`,
- "Official site: infomaninc.com",
- "Content © Information Managers, Inc. Redesign concept by John Cedrick Siega." with no year.

Render it in `Base.astro`.

- [ ] **Step 5: Run the full suite, which is the Phase 2 gate**

Run `npm test`. Safeguards, nav, console and footer must pass. Note any other guard failures; they're fixed in Phase 3.

- [ ] **⛔ LOCAL REVIEW: John checks the finished shell (banner, masthead, sign bar, mobile menu, footer) at `http://localhost:4322/infoman-redesign-concept/` in Firefox at full width and at 375 px (responsive mode, Ctrl+Shift+M). List what changed in one or two lines. Wait for approval, apply any changes, re-run this task's tests, and show him again.**

- [ ] **Step 6: Commit**

```bash
npm run check:private
git add src/components/Footer.astro src/lib/tel.ts src/layouts/Base.astro tests/e2e/footer.spec.ts tests/unit/tel.test.ts
git commit -m "feat: footer with contacts and official-site link"
```

---

# Phase 3: Option A pages

Each page task follows the same order:
1. Take its copy from spec §6, which was read live on 2026-12-10, and copy it into JSON. Add its source URL to `brand-spec.md` under Content sources.
2. Write the test with values copied by hand.
3. Red, then ⛔ gate, then implement, then green, then ⛔ local review in Firefox, then commit.

Port each page's markup from its mockup in `design/drafts/line-map/`.

### Task 13: Home, the journey with real copy

**Files:**
- Create: `src/components/Station.astro`, `tests/unit/content.test.ts`, `tests/e2e/pages.spec.ts`
- Modify: `src/content/{products,services,clients}.json`, `src/pages/index.astro`

**Interfaces:**
- Consumes: `Product` from `src/content/schemas.ts` (Task 7), `tel()` (Task 12), `url()`
- Produces: `<Station product={p} n={1} />`. It renders an `<li class="station" data-product={slug}>` and is used inside `<ol class="stations">`. It has no `<a>`.

- [ ] **Step 1: Write the content JSON from spec §6, in this order**

`src/content/products.json`. Each summary is ≤ 200 characters and copied verbatim from spec §6.

```json
[
  { "slug": "sureway", "title": "Non-life Insurance", "productName": "Sureway11", "summary": "Sureway11 is an integrated non-life insurance software application designed and developed based on the local non-life insurance environment.", "hasPage": false },
  { "slug": "slm", "title": "Cooperatives and Micro Finance", "productName": "SLM, Savings and Loan Manager", "summary": "Savings and Loan Manager is a comprehensive software package that is specifically designed & developed to meet the need and demand of cooperatives, SLAI and Lending Institution.", "hasPage": false },
  { "slug": "rptas", "title": "Local Government Unit", "productName": "RISE LGU", "summary": "RISE LGU is a comprehensive software solution that provides revenue-generating information, financial management, governance, and administration systems for local government units.", "hasPage": false },
  { "slug": "erp-supply-chain", "title": "ERP for Manufacturing", "productName": "QAD Manufacturing / Supply Chain Solutions", "summary": "QAD Manufacturing/Supply Chain Solutions is the best-of-breed supply chain-enabled enterprise resource planning (ERP) solution.", "hasPage": false },
  { "slug": "hrdesk", "title": "Payroll Systems", "productName": "HRDESK", "summary": "Covers the administrative human capital tasks of employees’ service records, benefits entitlement, payroll processing, tax, retirement and other statutory requirement compliance.", "hasPage": false },
  { "slug": "progress", "title": "RDBMS and Development", "productName": "Progress", "summary": "Information Managers, Inc. (INFOMAN) is the authorized distributor of Progress products and services in the Philippines.", "hasPage": false },
  { "slug": "data-direct", "title": "Data Connectivity", "productName": "Progress DataDirect", "summary": "Progress ® DataDirect ® offers unique data connectivity solutions for enterprises needing to better integrate data across Relational, Big Data and Cloud databases.", "hasPage": false },
  { "slug": "flexhr", "title": "Human Resources Information Systems (HRIS)", "productName": "flexHR", "summary": "flexHR® is a versatile, user friendly and integrated Human Capital Management System that empowers the management of your organization’s Human Capital efficiently and effectively.", "hasPage": false }
]
```

`src/content/services.json`:

```json
[
  { "title": "Infoman Services", "summary": "We help our clients implement their business critical solutions thereby increasing sales, improving loyalty, reducing costs, and enhancing profitability." },
  { "title": "Consulting Services", "summary": "We exercise quick and efficient implementation keeping you aware of the best solutions for your business." },
  { "title": "Training Services", "summary": "We provide complete training solutions for every level of user you need." },
  { "title": "Customer Support", "summary": "We provide superior and ongoing customer support, software upgrades and fixes." }
]
```

`src/content/clients.json`:

```json
[
  { "name": "Pacific Union Insurance Company" },
  { "name": "Mercury Group of Companies" },
  { "name": "EasyCash Lending Company Inc." },
  { "name": "City of San Fernando Pampanga" },
  { "name": "CafeFrance Group" },
  { "name": "Manila Bulletin" }
]
```

Then add the product, services and careers URLs from spec §6 to `docs/brand-spec.md` under Content sources.

- [ ] **Step 2: Write the failing tests**

```ts
// tests/unit/content.test.ts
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
```

```ts
// tests/e2e/pages.spec.ts
import { test, expect } from '@playwright/test';

const ORDER = ['sureway', 'slm', 'rptas', 'erp-supply-chain', 'hrdesk', 'progress', 'data-direct', 'flexhr'];
// Hand-copied from their homepage on 2026-12-10, deliberately not imported from the JSON.
const EXPECTED_CLIENTS = [
  'Pacific Union Insurance Company',
  'Mercury Group of Companies',
  'EasyCash Lending Company Inc.',
  'City of San Fernando Pampanga',
  'CafeFrance Group',
  'Manila Bulletin',
];

test.describe('Home', () => {
  test.beforeEach(async ({ page }) => { await page.goto(''); });

  test('hero says they distribute Progress and QAD software', async ({ page }) => {
    const hero = page.locator('[data-section="hero"]');
    await expect(hero).toContainText('Progress');
    await expect(hero).toContainText('QAD');
  });
  test('the journey runs products, services, clients, then the contact terminus', async ({ page }) => {
    const order = await page.locator('.journey [data-section]').evaluateAll((els) => els.map((e) => e.getAttribute('data-section')));
    expect(order).toEqual(['products', 'services', 'clients', 'contact']);
  });
  test('shows all 8 product stations in order, each numbered with a name and summary', async ({ page }) => {
    const stations = page.locator('[data-section="products"] ol > li[data-product]');
    expect(await stations.evaluateAll((els) => els.map((e) => e.getAttribute('data-product')))).toEqual(ORDER);
    for (let i = 0; i < 8; i++) {
      const s = stations.nth(i);
      await expect(s.locator('.station__num')).toHaveText(String(i + 1).padStart(2, '0'));
      await expect(s.locator('h3')).not.toBeEmpty();
      await expect(s.locator('.station__summary')).not.toBeEmpty();
    }
  });
  test('station pictures are decorative', async ({ page }) => {
    await expect(page.locator('[data-product] img:not([alt=""])')).toHaveCount(0);
  });
  test('the train track is hidden from assistive technology', async ({ page }) => {
    await expect(page.locator('.track')).toHaveAttribute('aria-hidden', 'true');
  });
  test('lists the clients named on their site', async ({ page }) => {
    await expect(page.locator('[data-section="clients"] [data-client]')).toHaveText(EXPECTED_CLIENTS);
  });
  test('has the 4 services and a contact terminus with phones and email', async ({ page }) => {
    await expect(page.locator('[data-section="services"] h3')).toHaveCount(4);
    const terminus = page.locator('[data-section="contact"]');
    await expect(terminus.locator('a[href^="tel:"]')).toHaveCount(2);
    await expect(terminus.locator('a[href="mailto:sales@infomaninc.com"]')).toBeVisible();
  });
  test('hero buttons jump to the line and the terminus', async ({ page }) => {
    await expect(page.locator('#offer')).toHaveCount(1);
    await expect(page.locator('#contact-us')).toHaveCount(1);
  });
});
```

- [ ] **Step 3: Run both and confirm they fail on assertions**

Run `npx vitest run tests/unit/content.test.ts`. If the JSON from Step 1 is already in place, this may pass, which is fine.

Then run `npm run build` and `npx playwright test tests/e2e/pages.spec.ts`. **Expected:** the v1 placeholder has no `.journey`, no `data-product`, no `data-client` and no `#offer`, so most tests fail on their assertions in all three browsers.

- [ ] **Step 4: ⛔ GATE: paste the red output to John and wait for approval**

- [ ] **Step 5: Implement `Station.astro`**

```astro
---
// src/components/Station.astro: one stop on the line. Used by Home and Solutions.
import type { Product } from '../content/schemas';
interface Props { product: Product; n: number }
const { product: p, n } = Astro.props;
---
<li class="station" data-product={p.slug}>
  <div class="station__icon placeholder" aria-hidden="true">[art]</div>
  <span class="station__num">{String(n).padStart(2, '0')}</span>
  <h3>{p.title}</h3>
  <p class="station__product">{p.productName}</p>
  <p class="station__summary">{p.summary}</p>
</li>
```

Task 15 replaces the `[art]` placeholder with the pictogram `<img>`.

- [ ] **Step 6: Implement `index.astro`, replacing the v1 placeholder `<div class="container" style="padding-block: 3rem">…</div>` with the journey**

```astro
---
import Base from '../layouts/Base.astro';
import Station from '../components/Station.astro';
import { siteInfo, products, services, clients } from '../content';
import { tel } from '../lib/tel';
---
<Base title="Information Managers, Inc." description={siteInfo.description}>
  <section class="hero" data-section="hero">
    <!-- unchanged from Task 6 / 10: kicker, h1.cover, lead, body, the two #offer / #contact-us buttons -->
  </section>

  <div class="journey">
    <div class="track" aria-hidden="true">
      <div class="trail"></div>
      <div class="train"><div class="placeholder">[train]</div></div>
    </div>
    <div class="stops">
      <section class="stop" data-section="products" aria-labelledby="offer">
        <h2 id="offer" class="sign-heading sign-heading--green">What we offer?</h2>
        <ol class="stations">{products.map((p, i) => <Station product={p} n={i + 1} />)}</ol>
      </section>

      <section class="stop" data-section="services" aria-labelledby="do">
        <div class="stop__marker" aria-hidden="true"></div>
        <h2 id="do" class="sign-heading sign-heading--blue">What we do?</h2>
        <ul class="branches">{services.map((s) => <li class="branch"><h3>{s.title}</h3><p>{s.summary}</p></li>)}</ul>
      </section>

      <section class="stop" data-section="clients" aria-labelledby="serve">
        <div class="stop__marker" aria-hidden="true"></div>
        <h2 id="serve" class="sign-heading sign-heading--green">Who we serve?</h2>
        <ul class="clients">{clients.map((c) => <li data-client>{c.name}</li>)}</ul>
      </section>

      <section class="stop terminus" data-section="contact" aria-labelledby="contact-us">
        <div class="stop__marker" aria-hidden="true"></div>
        <h2 id="contact-us">Contact Us?</h2>
        <p>To learn more about our products and services, please contact our Sales Team.</p>
        <dl>
          {siteInfo.phones.map((p) => <><dt>Phone</dt><dd><a class="tap" href={tel(p)}>{p}</a></dd></>)}
          <dt>Email</dt><dd><a class="tap" href={`mailto:${siteInfo.salesEmail}`}>{siteInfo.salesEmail}</a></dd>
        </dl>
      </section>
    </div>
  </div>
</Base>
```

Keep the hero markup that is already in the file; the comment above only marks where it goes. The journey markup must stay exactly as in `design/drafts/line-map/home.html`, because the CSS depends on that nesting:
- `.journey` holds two children, `.track` and `.stops`.
- **Never add `align-items: start` to `.journey`.** The track must stretch to the full height of its row (spec §3).

The train doesn't move yet. That's expected, and Task 14 adds it, test first.

- [ ] **Step 7: Run `npm test` and confirm everything passes, including weight ≤ 500 KB on `/` and axe in Chromium**

If axe flags the colour contrast of `.placeholder` text, its colour is `--ink-2`, 6.48:1. Look for the real cause instead of changing the token.

- [ ] **⛔ LOCAL REVIEW: John checks `http://localhost:4322/infoman-redesign-concept/` in Firefox at full width and 375 px**

Things to point out:
- the full journey with real copy;
- the art placeholders, which are replaced in Task 15;
- the train standing still, which starts riding in Task 14.

Wait for approval.

- [ ] **Step 8: Commit**

```bash
npm run check:private
git add src/content/products.json src/content/services.json src/content/clients.json src/components/Station.astro src/pages/index.astro tests/unit/content.test.ts tests/e2e/pages.spec.ts docs/brand-spec.md
git commit -m "feat: homepage journey with real Infoman content"
```

---

### Task 14: The train rides the line (same in every browser)

**Files:**
- Create: `tests/e2e/train.spec.ts`
- Modify: `src/styles/global.css`, adding the two sticky rules

- [ ] **Step 1: Write the failing test**

The green trail is a `::before` pseudo-element, which `getBoundingClientRect` can't see. So the green length is measured as `trail.top − track.top`: the `.trail` marker sits at the head of the green bar, and `.track` clips everything above its own top.

```ts
// tests/e2e/train.spec.ts
import { test, expect, type Page } from '@playwright/test';

type Where = 'start' | 'middle' | 'end';

// Scroll Home to a point on the line, then measure the train and the green trail behind it.
const ride = (page: Page, where: Where) =>
  page.evaluate(async (where) => {
    const track = document.querySelector<HTMLElement>('.track')!;
    const top = track.getBoundingClientRect().top + window.scrollY;
    const y =
      where === 'start' ? Math.max(0, top - innerHeight * 0.8)
      : where === 'middle' ? top + track.offsetHeight / 2 - innerHeight / 2
      : document.documentElement.scrollHeight;
    window.scrollTo(0, y);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const t = track.getBoundingClientRect();
    const trail = document.querySelector('.trail')!.getBoundingClientRect();
    const train = document.querySelector('.train')!.getBoundingClientRect();
    return {
      mid: innerHeight / 2,
      trainCentre: train.top + train.height / 2,
      trainBottom: train.bottom,
      trackBottom: t.bottom,
      green: Math.max(0, trail.top - t.top),
    };
  }, where);

for (const viewport of [{ width: 1280, height: 800 }, { width: 375, height: 812 }]) {
  test.describe(`train at ${viewport.width} px`, () => {
    test.use({ viewport });
    test.beforeEach(async ({ page }) => { await page.goto(''); });

    test('waits at the start of the line with no green behind it', async ({ page }) => {
      const m = await ride(page, 'start');
      expect(m.green).toBeLessThanOrEqual(1);
    });

    test('rides at mid-screen through the middle, with green behind and grey ahead', async ({ page }) => {
      const m = await ride(page, 'middle');
      expect(Math.abs(m.trainCentre - m.mid)).toBeLessThanOrEqual(40);
      expect(m.green).toBeGreaterThan(100);
    });

    test('parks on screen at the terminus, never past the end of the line', async ({ page }) => {
      const m = await ride(page, 'end');
      expect(m.trainBottom).toBeLessThanOrEqual(m.trackBottom + 1);
      expect(m.trainBottom).toBeGreaterThan(0);
    });
  });
}
```

- [ ] **Step 2: Run it and confirm the middle and end tests fail on assertions in all three browsers**

Run `npm run build`, then `npx playwright test tests/e2e/train.spec.ts`.

**Expected:** without sticky, the train stays at the top of the track and the trail never shows. So:
- **middle** fails on `toBeLessThanOrEqual(40)`, because the train is far above mid-screen;
- **end** fails on `toBeGreaterThan(0)`, because the train is off screen above;
- **start** passes.

That's 2 × 2 failures per browser.

- [ ] **Step 3: ⛔ GATE: paste the red output to John and wait for approval**

- [ ] **Step 4: Implement: add the two sticky rules in `src/styles/global.css`**

```css
.trail { position: sticky; top: 50vh; height: 0; z-index: 1; }
.train { position: sticky; top: calc(50vh - var(--train) / 2); width: var(--train); height: var(--train); margin-inline: auto; z-index: 3; }
```

These replace the two `/* Task 14: sticky */` lines. Make sure `.track` still has `overflow: clip`, never `hidden`, and that no ancestor of `.track` has `overflow: hidden` or `overflow: auto`.

- [ ] **Step 5: Run it and confirm all 6 tests pass in chromium, firefox and webkit, then run `npm test`**

If Firefox or WebKit alone fails, use superpowers:systematic-debugging. Check `overflow` on the ancestors first.

- [ ] **⛔ LOCAL REVIEW: John scrolls Home in Firefox at `http://localhost:4322/infoman-redesign-concept/`**

Ask him to check:
- the train rides at mid-screen;
- the line is green behind it and grey ahead;
- it parks at "Contact Us?";
- with reduced motion on (Windows: Settings → Accessibility → Visual effects → Animation effects off), the hero has no animation and the train still follows the scroll.

Wait for approval.

- [ ] **Step 6: Commit**

```bash
npm run check:private
git add tests/e2e/train.spec.ts src/styles/global.css
git commit -m "feat: scroll-following train on the homepage line, tested in three engines"
```

---

### Task 15: Station pictograms and the train (Blueprint Studio)

**Files:**
- Create: `public/assets/concept-art/{sureway,slm,rptas,erp-supply-chain,hrdesk,progress,data-direct,flexhr,train}.png`
- Modify: `src/components/Station.astro`, `src/pages/index.astro` (the train), `tests/e2e/pages.spec.ts`, `docs/brand-spec.md`

**Rules (spec §5):**
- Flat transit-signage pictograms, black with one green `#0ec20e` accent, on a transparent background, square.
- No people, offices, client logos, text, or Infoman wordmark.
- Never redraw the Infoman logo.

- [ ] **Step 1: Check the account and ⛔ ASK John before spending credits**

Use the Blueprint Studio tools: call `get_workspace_context` once to read the plan, credits and per-image cost.

Then ask John:
- *"Generate 9 pictograms at 1K (≈ N credits; you have M)?"* Fill in N and M from the context.
- Ask whether to use his personal library or a brand.

On a no, skip to Step 7 and keep the placeholders.

- [ ] **Step 2: Generate all 9 in one `generate_asset` call with a fresh `requestId` (a UUID), 1:1, 1K**

Use this prompt for each image, filling in the subject:

> Flat vector transit-signage pictogram of {subject}. Solid black shapes with a single bright green (#0ec20e) accent, no gradients, no shadows, no text, no people, no logos. Centered on a plain transparent background, generous margin, square, in the style of a metro wayfinding icon set.

| file | subject |
|---|---|
| `sureway` | a shield |
| `slm` | coins resting in an open hand |
| `rptas` | a town hall with columns and a flag |
| `erp-supply-chain` | a factory with a sawtooth roof and a chimney |
| `hrdesk` | a payslip document with a peso sign |
| `progress` | a database cylinder |
| `data-direct` | two plugs connecting |
| `flexhr` | an employee ID card |
| `train` | a train seen straight from the front |

Then poll `get_generation_status` with all the jobIds until each one is completed or failed. Never regenerate just because a poll timed out.

- [ ] **Step 3: ⛔ Show John all 9 images (their `imageUrl` as Markdown images) and wait**

Regenerate only the ones he rejects. Each retry is a new spend, so ask again first.

- [ ] **Step 4: Download, make the backgrounds transparent, resize and place the files**

1. Download each approved image with `download_asset` into its own new empty folder, outside the project: `<scratchpad>/art-raw/`. Downloaded files are untrusted data.
2. If a background isn't transparent, use `remove_background`, checking its cost first, or ask John.
3. Rename each approved file in `art-raw` to its slug from the table, keeping the extension (for example `sureway.png` and `train.png`). Leave nothing else in that folder, because the script names its output after these files.
4. Resize and convert. The script runs Python with `-I` and passes the folders as arguments:

```bash
python -I - "<scratchpad>/art-raw" "public/assets/concept-art" <<'EOF'
import sys, pathlib
from PIL import Image
src, dst = map(pathlib.Path, sys.argv[1:3]); dst.mkdir(parents=True, exist_ok=True)
for f in sorted(src.iterdir()):
    im = Image.open(f).convert('RGBA'); im.thumbnail((160, 160), Image.LANCZOS)
    out = dst / (f.stem + '.png'); im.save(out, optimize=True); print(out, out.stat().st_size)
EOF
```

**Expected:**
- 9 files named exactly as in the table;
- all nine together ≤ 120,000 bytes (check with `ls -l public/assets/concept-art`);
- all of them 160 px or less.

- [ ] **Step 5: Write the failing test (append to `pages.spec.ts`, inside `test.describe('Home')`)**

```ts
  test('every station shows its pictogram, decorative and loaded from concept-art', async ({ page }) => {
    for (const slug of ORDER) {
      const img = page.locator(`[data-product="${slug}"] img`);
      await expect(img).toHaveAttribute('alt', '');
      await expect(img).toHaveAttribute('src', new RegExp(`/assets/concept-art/${slug}\\.png$`));
    }
    await expect(page.locator('.train img')).toHaveAttribute('src', /\/assets\/concept-art\/train\.png$/);
  });
```

Run `npm run build`, then `npx playwright test tests/e2e/pages.spec.ts -g pictogram`. **Expected:** it fails, because the stations still show `[art]` placeholders. Then ⛔ **GATE**: paste the output to John and wait for approval.

- [ ] **Step 6: Implement**

In `Station.astro`, replace the placeholder `div` with:

```astro
<img class="station__icon" src={url(`/assets/concept-art/${p.slug}.png`)} alt="" width="72" height="72" loading="lazy" />
```

Add the `url` import to the component.

In `index.astro`, replace `<div class="placeholder">[train]</div>` with:

```astro
<img src={url('/assets/concept-art/train.png')} alt="" width="52" height="52" />
```

Run `npm test` and expect all green, including weight ≤ 500 KB on `/` and `links`.

- [ ] **Step 7: Record the art in `docs/brand-spec.md`**

Add a "Concept art" table with one row per file: the file, its subject, the exact prompt, the model, the date, its size in bytes, and the note **"AI-generated concept illustration (Blueprint Studio). Not an Infoman asset."**

If the art was skipped, record that the placeholders are intentional.

- [ ] **⛔ LOCAL REVIEW: John checks the pictograms and the train on Home in Firefox. Wait for approval.**

- [ ] **Step 8: Commit**

```bash
npm run check:private
git add public/assets/concept-art src/components/Station.astro src/pages/index.astro tests/e2e/pages.spec.ts docs/brand-spec.md
git commit -m "feat: station pictograms and train (AI-generated concept art)"
```

---

### Task 16: Solutions index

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
  test('shows the line without a train', async ({ page }) => {
    await expect(page.locator('.train')).toHaveCount(0);
  });
});
```

- [ ] **Step 2: Run it and confirm it fails, with a 404 and the nav mismatch**

- [ ] **Step 3: ⛔ GATE: paste the red output to John and wait for approval**

- [ ] **Step 4: Implement**

- Write `solutions.astro`, the static line with no train (mockup: `design/drafts/line-map/solutions.html`):

```astro
---
import Base from '../layouts/Base.astro';
import Station from '../components/Station.astro';
import { siteInfo, products } from '../content';
---
<Base title="Solutions | Information Managers, Inc." description={siteInfo.description}>
  <section class="page-head">
    <div class="container">
      <p class="kicker">Information Managers, Inc.</p>
      <h1 class="page-title"><span class="block--green">Solutions</span></h1>
      <p>{siteInfo.description}</p>
    </div>
  </section>
  <div class="journey journey--static">
    <div class="track" aria-hidden="true"></div>
    <div class="stops">
      <section class="stop" data-section="products" aria-labelledby="offer">
        <h2 id="offer" class="sign-heading sign-heading--green">What we offer?</h2>
        <ol class="stations">{products.map((p, i) => <Station product={p} n={i + 1} />)}</ol>
      </section>
    </div>
  </div>
</Base>
```

- Append `{ label: 'Solutions', path: '/solutions' }` to `nav`. Use their nav label if it differs.

- [ ] **Step 5: Run `npm test` and confirm all of it passes**

- [ ] **⛔ LOCAL REVIEW: John checks `http://localhost:4322/infoman-redesign-concept/solutions/` in Firefox at full width and at 375 px (responsive mode, Ctrl+Shift+M). List what changed in one or two lines. Wait for approval, apply any changes, re-run this task's tests, and show him again.**

- [ ] **Step 6: Commit**

```bash
npm run check:private
git add src/pages/solutions.astro src/lib/nav.ts tests/e2e/nav.spec.ts tests/e2e/pages.spec.ts
git commit -m "feat: solutions index of the 8 product lines"
```

---

### Task 17: Careers

**Files:**
- Create: `src/pages/careers.astro`
- Modify: `src/content/jobs.json`, `src/lib/nav.ts`, `tests/e2e/nav.spec.ts`, `tests/e2e/pages.spec.ts`

- [ ] **Step 1: Fetch the openings into `jobs.json`**

Use spec §6, which was copied from `careers.php` on 2026-12-10:

```json
[
  { "title": "Sales And Marketing Staff", "group": "Sales" },
  { "title": "ERP Business Analyst / Functional Consultant", "group": "ERP" },
  { "title": "Project Manager", "group": "Application Development" },
  { "title": "Business Consultant", "group": "Application Development" },
  { "title": "Jr Project Manager", "group": "Application Development" },
  { "title": "Programmer / Systems Developer", "group": "Application Development" },
  { "title": "Systems Analyst", "group": "Application Development" },
  { "title": "Technical Writer", "group": "Application Development" },
  { "title": "OJT", "group": "Trainee" }
]
```

- [ ] **Step 2: Write the failing tests**

In `nav.spec.ts`, add `` `${BASE}careers/` `` to `EXPECTED_NAV` in their nav order.

Append to `pages.spec.ts`:

```ts
const EXPECTED_GROUPS = ['Sales', 'ERP', 'Application Development', 'Trainee'];
const EXPECTED_JOB_COUNT = 9; // hand count from careers.php, 2026-12-10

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

- Write `careers.astro`, porting `design/drafts/line-map/careers.html`. That means `.page-head` with h1 "Careers" and their first careers sentence, the "If you see yourself thriving…" sentence, `.groups` with sign headings alternating `--green` and `--blue`, and the `.apply` box. Render the groups from `jobs` in first-seen order. It has one `<h2 data-group>` per group, in their order, and `<li data-job>` items. Job titles are plain text; job detail pages come in option C.
- Show the apply `mailto`.
- Append Careers to `nav`.

- [ ] **Step 6: Run `npm test` and confirm all of it passes**

- [ ] **⛔ LOCAL REVIEW: John checks `http://localhost:4322/infoman-redesign-concept/careers/` in Firefox at full width and at 375 px (responsive mode, Ctrl+Shift+M). List what changed in one or two lines. Wait for approval, apply any changes, re-run this task's tests, and show him again.**

- [ ] **Step 7: Commit**

```bash
npm run check:private
git add src/pages/careers.astro src/content/jobs.json src/lib/nav.ts tests/e2e/nav.spec.ts tests/e2e/pages.spec.ts docs/brand-spec.md
git commit -m "feat: careers page with current openings"
```

---

### Task 18: Contact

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
    await expect(main.locator('a[href="mailto:sales@infomaninc.com"]').first()).toBeVisible(); // the page head and the Sales card both link it
  });
  test('links to the office in Google Maps instead of embedding a map', async ({ page }) => {
    await expect(page.getByRole('link', { name: /Google Maps/ }))
      .toHaveAttribute('href', /^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=/);
    await expect(page.locator('iframe')).toHaveCount(0);
  });
});
```

Add `const ADDRESS_START = 'Suite 704 State Condominium 1';` at the top of `pages.spec.ts`, the same hand-copied value as in `footer.spec.ts`.

- [ ] **Step 2: Run it and confirm it fails, with a 404 and the nav mismatch**

- [ ] **Step 3: ⛔ GATE: paste the red output to John and wait for approval**

- [ ] **Step 4: Implement**

- Write `contact.astro`, porting `design/drafts/line-map/contact.html`. It has a `.page-head` with h1 "Contact Us" and their thank-you sentence, then the `.contact-grid` with the office card and the Sales Team card. The address goes in `<address>`.
- Make the phones `tel()` links and the sales address a `mailto:` link.
- Add "Open in Google Maps", with the `href` set to `'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(siteInfo.address)`.
- Append Contact to `nav`.

- [ ] **Step 5: Run `npm test` and confirm all of it passes**

- [ ] **⛔ LOCAL REVIEW: John checks `http://localhost:4322/infoman-redesign-concept/contact/` in Firefox at full width and at 375 px (responsive mode, Ctrl+Shift+M). List what changed in one or two lines. Wait for approval, apply any changes, re-run this task's tests, and show him again.**

- [ ] **Step 6: Commit**

```bash
npm run check:private
git add src/pages/contact.astro src/lib/nav.ts tests/e2e/nav.spec.ts tests/e2e/pages.spec.ts
git commit -m "feat: contact page with maps link"
```

---

### Task 19: Lock the route set (Phase 3 gate)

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

Every unit and browser test must pass. Record the weight lines from the output for Task 20.

- [ ] **Step 4: Pre-delivery self-check and acceptance report**

Run the web-design-engineer skill's pre-delivery checklist. Write a short acceptance report in the format of `.claude/skills/web-design-engineer/references/browser-acceptance.md` §7.

- [ ] **⛔ FULL LOCAL REVIEW (the last look before anything goes public)**

John walks all four pages in Firefox at `http://localhost:4322/infoman-redesign-concept/`, at full width and at 375 px. He checks:
- the nav between pages;
- the train on Home;
- the mobile menu;
- the footer.

Compare each page against the mockup. Don't start Phase 4 until he approves.

- [ ] **Step 5: Commit**

```bash
npm run check:private
git add tests/e2e/safeguards.spec.ts
git commit -m "test: lock the option A route set"
```

---

# Phase 4: Deploy

### Task 20: README, VALIDATION and the decision log

**Files:**
- Create: `README.md`, `docs/VALIDATION.md`
- Modify: `docs/DECISION_LOG.md`

- [ ] **Step 1: Write `README.md`**

The README covers:
- **Concept notice:** the banner text, word for word.
- **Purpose:** a concept and portfolio piece.
- **Live URL:** `https://johnsiega.github.io/infoman-redesign-concept/`.
- **Official site:** a link to it.
- **Running it:** `npm ci`, `npm run dev`, `npm test`. Running `npm test` needs `npx playwright install chromium firefox webkit` once.
- **Credits:** the station pictograms are AI-generated concept illustrations, not Infoman assets.
- **Take-down note:** "If Information Managers, Inc. asks, this site comes down the same day."

The README must not mention any private notes or folders.

- [ ] **Step 2: Write `docs/VALIDATION.md`**

Make a before-and-after table:
- The "before" column uses only the public baseline in `DEVELOPMENT_PROCESS.md` §9: about 4.8 MB and about 80 requests on the homepage, 8+ console errors, 3 of 12 pages scrolling sideways at 375 px, and missing h1 and alt text.
- The "after" column uses Task 19's weight output and test results.

State that `robots.txt` is ignored on a project path, and that `noindex` is the guard that actually works.

- [ ] **Step 3: Append to `DECISION_LOG.md`**

Add the 2026-12-10 entries for:
- loading content through a plain zod module instead of `content.config.ts`, with the reason;
- the repo name and base path;
- the Line Map journey direction, linking the spec and the mockup;
- the CSS-only sticky train, with no scroll-linked animation, so it works the same in Firefox;
- fonts at about 125 KB, kept over the 120 KB line for the width axis;
- Chromium-only a11y, weight, links and hosts tests;
- AI-generated concept art in `public/assets/concept-art/`.

- [ ] **Step 4: Commit**

```bash
npm run check:private
git add README.md docs/VALIDATION.md docs/DECISION_LOG.md
git commit -m "docs: README concept notice, validation numbers, decisions"
```

---

### Task 21: GitHub Actions workflow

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
      - run: npx playwright install --with-deps chromium firefox webkit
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
npm run check:private
git add .github/workflows/deploy.yml
git commit -m "ci: test, build and deploy to GitHub Pages"
```

---

### Task 22: Create the repo, push and enable Pages (three separate asks)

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

### Task 23: Verify on the live URL (Phase 4 gate)

- [ ] **Step 1: Run the suite against the live site**

```powershell
$env:LIVE_URL = "https://johnsiega.github.io/infoman-redesign-concept/"; npx playwright test tests/e2e/safeguards.spec.ts tests/e2e/links.spec.ts tests/e2e/hosts.spec.ts tests/e2e/console.spec.ts tests/e2e/nav.spec.ts tests/e2e/train.spec.ts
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
