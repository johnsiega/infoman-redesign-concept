# Infoman Website Redesign (Unofficial Concept): Development Process

> Status: approved plan, December 10, 2026 (Asia/Manila).
> Structure follows `D:\Cloud-Native_AI_Harness\Development_Process.md`.
> TDD is mandatory. The implementing agent writes the test first and shows it failing before it writes the implementation.
> Tonight's scope is option A (Phases 0–4). Option C (Phases 5–7) is added to the same site afterwards.
> This repo is public. Private findings and raw crawl data live in `docs/private/`, which is gitignored and must never be committed.

---

## 0. One-sentence definition

An unofficial, clearly labelled redesign concept of infomaninc.com. It is rebuilt as a static, mobile-first Astro site from Infoman's own content and published on GitHub Pages, so that Information Managers, Inc. can see what a modern version of their site could look like.

---

## 1. Claims and evidence

| Claim | Evidence |
|---|---|
| Can't be mistaken for the real site | Every page has the "Unofficial concept" banner, "Concept" in the tab title, and `noindex`. `robots.txt` disallows everything. The demo form sends nothing. A test checks all of these on every built page. |
| Works on phones | A Playwright test at 375 px finds no sideways scroll on any route. Today 3 of 12 key pages scroll sideways. |
| Much lighter | The homepage transfers ≤ 500 KB. Today it is about 4.8 MB, measured December 10, 2026. |
| Accessible | axe finds zero serious or critical issues on every route. Today 169 of 265 pages have no `<h1>`, and 9 of 13 homepage images have no alt text. |
| Clean in the browser | No console errors on any route. Today the homepage logs 8 or more. |
| No third-party scripts | A test allows only the site's own host. The current site loads several outside trackers. |
| Same lead form, safer (option C) | The brochure form keeps the exact current field names, so their handler could still accept it. The email field rejects bad addresses. |
| Every old page has a new place (option C) | `redirects.json` covers all 250 working URLs in `tests/fixtures/legacy-urls.json`. A test fails if one is missing. |
| Honest content | Copy comes from their pages, client names are only ones already on their site, and nothing is invented. |

---

## 2. Scope

### Tonight: option A (Phases 0–4)

1. **Home:**
   - Header with desktop and mobile navigation.
   - Hero: what they do (Progress and QAD software distributor and solutions provider), in their own wording. Use a date or year only if their site states it.
   - What we offer: the 8 product lines.
   - Services, clients (names from their site), contact, footer.
2. **Solutions:** an index of the 8 product lines. In option A the cards are not links. They become links when the product pages exist in Phase 5.
3. **Careers:** the openings listed on their careers page, grouped as they group them, with the apply address shown there. Job detail pages come in option C.
4. **Contact:** address, phone numbers, sales email, and a link to open the office location in Google Maps. No embedded map, because that would add a third-party host.
5. **GitHub Pages deploy** through GitHub Actions, with every safeguard in place.
6. The navigation links only to pages that exist. Missing sections are left out of the menu until they're built.

### Later: option C (Phases 5–7)

- 8 product pages with the demo brochure form.
- 4 services, plus About, Clients, Partners and Legal.
- 9 job pages, 27 press releases, 18 event pages, News and Progress Trends.
- Pagefind search, a 404 page, and `redirects.json` with a generated `.htaccess` file (produced only, never applied to their server).

### Safeguards, on every page from the first deploy

- Banner: "Unofficial redesign concept by John Cedrick Siega. Not affiliated with or endorsed by Information Managers, Inc. Visit the official site: infomaninc.com".
- The tab title ends with "(Concept)".
- `<meta name="robots" content="noindex, nofollow">`, plus `robots.txt` with `Disallow: /`.
- Any form is a demo. Submitting shows "Demo only, nothing was sent" and makes no network request.
- The README says the same, and is written as a concept and portfolio piece.

### Out of scope

- **Rebuilding the legacy pages.** That's about 170 older `.html` pages, plus the copies under `/version3/` and `/infoman/`. They become redirect entries only, in C.
- **A content editor (CMS),** which depends on their hosting.
- **Real form submission,** a custom domain, analytics and translations.
- **Any change to their live site.**
- **Security testing.** Findings come only from passive observation.

---

## 3. Stack decisions

| Layer | Choice | Justification |
|---|---|---|
| Site generator | Astro, static output | Decided December 10. See `DECISION_LOG.md`. Shared layouts and content collections, zero JavaScript by default, and plain HTML output. |
| Hosting | GitHub Pages, deployed by GitHub Actions with the official `withastro/action` | Free, and tied to the repo. It's a project site, so `astro.config.mjs` sets `site: "https://<github-user>.github.io"` and `base: "/<repo>"`. |
| Styling | Hand-written CSS with custom properties | Matches the web-design-engineer skill's "declare tokens first" rule. No Tailwind. |
| Design process | `web-design-engineer` skill from ConardLi/garden-skills | Redesign · Overhaul mode: Design Read, then tokens, then v0, then full build. |
| Content | Markdown and JSON in `src/content/`, validated by zod schemas | A missing or bad field fails the build, not the page. |
| Extraction | Copied by hand for option A. A Node script with `cheerio` comes in option C. | Four pages of copy don't need a scraper. Option C's 60+ pages do. |
| Search (C) | Pagefind | Static, no server, no ads. First to be cut. |
| Unit tests | Vitest | Schemas, base-path links, form validation, redirect map. |
| Browser tests | `@playwright/test` with `@axe-core/playwright`, against `astro preview` | Mobile overflow, console errors, links, accessibility, host allowlist and safeguards. |

---

## 4. Architecture

```text
src/content/  site.json (contacts, address, phones)   products.json (8 lines)
              services.json   clients.json   jobs.json
  │  zod schemas (src/content.config.ts) → build fails on bad content
  ▼
Astro pages + Base layout (ConceptBanner, Header, MobileNav, Footer, noindex)
  ▼
dist/  static HTML, CSS, images (all links prefixed with the base path)
  ├── astro preview → Vitest and Playwright + axe acceptance suite
  └── git push to main → GitHub Actions (test → build → deploy) → GitHub Pages
```

- The site makes no requests to `infomaninc.com` or any other host at runtime.
- Every image it uses is copied into `public/assets/infoman-brand/`, and `docs/brand-spec.md` lists them.
- **Base-path rule:** every internal link and asset uses `import.meta.env.BASE_URL`. A test catches bare `/`-rooted links, which break on a GitHub Pages project site.

---

## 5. File structure

```text
infoman-redesign/
  .claude/skills/web-design-engineer/     # design skill
  .github/workflows/deploy.yml            # test → build → deploy to Pages
  .gitignore                              # includes docs/private/
  README.md                               # concept notice, how to run
  astro.config.mjs                        # site + base for GitHub Pages
  docs/
    DEVELOPMENT_PROCESS.md                # this file
    DECISION_LOG.md
    brand-spec.md                         # logo, colours, assets used
    VALIDATION.md                         # before and after numbers
    private/                              # gitignored, never committed
      FINDINGS_FOR_INFOMAN.md
      infoman-crawl.json
  public/
    robots.txt                            # Disallow: /
    assets/infoman-brand/                 # their logo and images, unmodified
  src/
    content.config.ts
    content/{site,products,services,clients,jobs}.json
    layouts/Base.astro
    components/{ConceptBanner,Header,MobileNav,Footer,ProductCard}.astro
    pages/{index,solutions,careers,contact}.astro      # option A
    lib/url.ts                                         # base-path helper
  tests/
    fixtures/legacy-urls.json             # 250 working old URLs, for C's redirect test
    unit/{schemas,url}.test.ts
    e2e/{safeguards,mobile,console,links,a11y,hosts,weight,nav}.spec.ts
```

---

## 6. Data contracts

```ts
type Site = {
  company: "Information Managers, Inc.";
  address: string;                         // as on their Contact page
  phones: string[];                        // ["(632) 8 843-1786", "(632) 8 843-6581"]
  salesEmail: "sales@infomaninc.com";
  careersEmail: "admin@infomaninc.com";
  officialUrl: "https://www.infomaninc.com";
};

type Product = {
  slug: string;              // "sureway", "slm", "rptas", "erp-supply-chain", "hrdesk", "progress", "data-direct", "flexhr"
  title: string;             // menu label, e.g. "Non-life Insurance"
  summary: string;           // ≤ 200 chars, from their copy
  hasPage: boolean;          // false in option A; true once Phase 5 builds it
};

type Job = { title: string; group: "Sales" | "ERP" | "Application Development" | "Trainee" };

// Option C. Field names copied exactly from the live product forms.
type InquiryPayload = {
  name: string; subject?: string; company: string; position: string;
  email: string;             // type="email", validated
  contact: string; system: string; msg: string;
  Brochure_Requested?: string;
};

type Redirect = { from: string; to: string; status: 301 };   // option C
```

---

## 7. TDD strategy and test-review gate

**Rule:** the agent writes the test file and the function signature first, runs it against a stub, and pastes the failing output. Implementation starts only after John approves the test.

### Test-review checklist

| Criterion | Pass | Fail |
|---|---|---|
| Behaviour-focused | Name says what a visitor or reviewer sees | Name describes internal calls |
| Falsifiable | Breaking the code makes it fail | Passes with an empty page |
| Edge cases | Missing content field, link without base path, menu opened by keyboard | Happy path only |
| No tautology | Concrete expected values written by hand | Only `toBeDefined()` |
| Mock discipline | Network mocked, pure logic not mocked | Mocking the function under test |
| Deterministic | No live requests to infomaninc.com in any test | Live request in a test |
| Red-run evidence | Fails on an assertion against a stub, output pasted | Fails on an import error |

### Unit tests

- **Base-path URLs:** `url("/contact")` with base `/repo` returns `/repo/contact/`. A built page containing `href="/` without the base fails.
- **Schemas:** a product missing `title` fails the build, as does an unknown job `group`.
- **Option C:** inquiry payload keys equal the nine live field names exactly, and `not-an-email` is rejected. `redirects.json` covers every path in `legacy-urls.json`, and no entry points to itself.

### Browser tests (every built route, against `astro preview` with the base path)

- **Safeguards:** banner text present, title ends with "(Concept)", `noindex` meta present, `robots.txt` disallows all, and the official-site link points to `https://www.infomaninc.com`.
- **Mobile:** at 375 × 812, `scrollWidth <= clientWidth`, and tap targets are at least 44 px.
- **Console:** zero `console.error` entries and zero failed requests.
- **Links:** every internal link and asset returns 200.
- **Accessibility:** axe reports zero serious or critical issues, and there is exactly one `<h1>` per page.
- **Hosts:** every request goes to the preview host. Any other host fails.
- **Weight:** the homepage transfers ≤ 500 KB, and other pages ≤ 800 KB.
- **Navigation:** the mobile menu opens by keyboard and touch, `aria-expanded` toggles, and Escape closes it.

### Repo safety check

CI fails if `git ls-files docs/private` returns anything.

---

## 8. Phases

Estimates assume an AI agent does most of the coding and John reviews at each gate.

| Phase | When | Time | Gate |
|---|---|---|---|
| 0: Setup | Tonight | 45m | Astro project, `.gitignore`, test tooling. Safeguard and base-path tests written and failing for the right reason. |
| 1: Design system + v0 | Tonight | 1–1.5h | Skill's Design Read and tokens written to `brand-spec.md`. v0 homepage with placeholders. **John approves the v0.** |
| 2: Shell | Tonight | 1–1.5h | Base layout, banner, header, mobile navigation, footer. Safeguard, navigation and console tests pass. |
| 3: Option A pages | Tonight | 2–3h | Home, Solutions, Careers, Contact with real copy. Every browser test passes. |
| 4: Deploy | Tonight | 30–45m | Repo created and pushed (John approves first). Actions builds and deploys. The live URL shows the banner, `noindex` and `robots.txt`, and every link works under the base path. |
| 5: C pages | Later | 4–6h | Products with demo form, services, About, Clients, Partners, Legal, jobs, press, events, News, Trends |
| 6: Redirects, search, 404 | Later | 2–3h | Redirect test green, Pagefind works, 404 page |
| 7: Validation | Later | 1–2h | `VALIDATION.md` has before and after numbers and screenshots. Findings note reviewed and sent privately. |

Tonight totals about 6–7.5 hours.

**Cut order tonight:**
1. Motion and hover polish
2. The Careers page becomes a plain list
3. The Solutions index drops images
4. Deploy tomorrow instead of tonight

**Cut order for C:**
1. Pagefind search
2. Event pages (keep one archive list)
3. Press release bodies (keep titles and dates)
4. Redirect map

**Never cut:**
- Every safeguard in section 2
- `docs/private/` stays uncommitted
- Real copy only
- Tests first
- The 375 px, accessibility, host-allowlist and base-path tests

---

## 9. Risks

| Risk | Response |
|---|---|
| Mistaken for the real site | Banner, "(Concept)" title, `noindex`, `robots.txt`, demo-only form, official-site link, and a README notice. |
| Private findings published | They live in gitignored `docs/private/`, and CI fails if anything there is tracked. Never paste them into issues, commits or the README. |
| Broken links on Pages (base path) | `base` in config, a URL helper, and a test for bare `/` links. Run tests against `astro preview` with the base path. |
| Using their logo and copy | Their real `logo3.png`, unmodified (360 × 72, low resolution). `brand-spec.md` notes that a vector is needed. Don't redraw it. |
| Stale content | Date anything from 2016 or earlier, and don't present it as current. |
| Running out of time tonight | The tonight cut order. Deploying tomorrow is acceptable. Shipping without safeguards is not. |
| Infoman objects | Take the site down (disable Pages or make the repo private) the same day. |

### Baseline (crawl of December 10, 2026)

- **Pages:** 274 URLs found. 250 returned 200 and 15 returned 404. Of the working ones, 77 are the current PHP site and about 170 are older `.html` pages still online.
- **Homepage:** about 80 requests and about 4.8 MB. Images are about 4 MB, including a 994 KB logo PNG at 2550 × 1200.
- **Scripts:** 47 script tags, with two jQuery versions.
- **Errors:** 8 or more console errors on the homepage. Two missing font stylesheets mean the Roboto font never finishes loading.
- **Mobile:** Contact, Events and Partners scroll sideways at 375 px. Every page has small text and small tap targets.
- **Content:** the footer copyright is 2021 and the newest event is from 2016. Job pages carry the wrong title. One email link is malformed.
- **Works today:** desktop and mobile menus, Google site search, and the HTTP-to-HTTPS redirect.

---

## 10. Completion checklist

### Tonight (option A)
- [ ] Safeguard and base-path tests were red first
- [ ] Design Read, tokens and v0 approved
- [ ] Home, Solutions, Careers and Contact pass every browser test
- [ ] Homepage ≤ 500 KB, with before and after recorded in `VALIDATION.md`
- [ ] `docs/private/` not tracked by git
- [ ] Live on GitHub Pages, with the safeguards checked on the live URL

### Later (option C)
- [ ] All C templates and content built
- [ ] `redirects.json` covers all 250 working old URLs
- [ ] Findings note reviewed and sent privately
- [ ] `DECISION_LOG.md` records each choice and why
