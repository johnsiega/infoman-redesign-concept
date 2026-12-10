# Decision Log

## 2026-12-10: Site generator is Astro (static output)

- **Decision:** build the concept with Astro, producing static HTML.
- **Why:** option C has about 77 pages that share one header and footer, and repeating content (27 press releases, 18 events, 9 jobs, 8 products). Astro's layouts and content collections turn each of those into one template plus content files. It ships no JavaScript unless a page needs it, and its output is plain HTML that any static host can serve.
- **Rejected:** plain HTML files. They are fine for option A's four pages, but a shared-header fix would mean editing about 77 files in option C.
- **Decided by:** John, after the site crawl.

## 2026-12-10: Target option C, with option A as Phase 3's gate

- **Decision:** plan the full rebuild (C), and make the four-page version (A) the Phase 3 gate.
- **Why:** falling back to A means stopping at that gate, so no work is thrown away.
- **Decided by:** John.

## 2026-12-10: Public on GitHub Pages, with safeguards

- **Decision:** deploy publicly on GitHub Pages so Infoman can open it. Every page carries the "Unofficial concept" banner, a "(Concept)" title and `noindex`. `robots.txt` blocks crawlers, and forms are demo-only.
- **Replaces:** an earlier local-only default.
- **Why:** John wants to send Infoman a link. The safeguards keep it from being mistaken for their real site.
- **Private material:** findings and raw crawl data stay in gitignored `docs/private/`.
- **Decided by:** John.

## 2026-12-10: Option A tonight, option C later

- **Decision:** build and deploy option A on December 10, and add option C's pages to the same site afterwards.
- **Why:** C was estimated at more than a day of work. A is a complete deliverable on its own.
- **Decided by:** John.

## 2026-12-10: Line Map journey design

- **Decision:** build the approved Line Map direction: see `docs/superpowers/specs/2026-12-10-line-map-journey-design.md` and the mockup in `design/drafts/line-map/`.
- **Decided by:** John.

## 2026-12-10: Content is a plain zod module

- **Decision:** parse the JSON in `src/content/index.ts` instead of using Astro's `content.config.ts`.
- **Why:** a plain module still fails the build on bad content, and Vitest can import it.

## 2026-12-10: Repo name and base path

- **Decision:** `johnsiega/infoman-redesign-concept`, base path `/infoman-redesign-concept/`, set once in `repo.config.mjs`.

## 2026-12-10: CSS-only sticky train

- **Decision:** the train uses `position: sticky` and `overflow: clip`, with no scroll-linked animation or script.
- **Why:** it behaves the same in Chromium, Firefox and WebKit.

## 2026-12-10: Keep Archivo, about 125 KB of fonts

- **Decision:** accept fonts slightly over the 120 KB line.
- **Why:** the hero depends on Archivo's width axis, and the homepage is well under budget.
- **Decided by:** John.

## 2026-12-10: Test setup

- Accessibility, weight, link and host tests run in Chromium only, because their results don't depend on the engine.
- Playwright uses 2 workers: with 8, WebKit on Windows crashed with an out-of-memory error.
- Task 6 got a small unit test for fonts and the hero heading, which the plan didn't have.
- The plan expected the console spec to report a 404 for an unfollowed link. It can't; the links spec covers that.

## 2026-12-10: Concept art is hand-written SVG

- **Decision:** AI-generated SVG pictograms and train in `public/assets/concept-art/`, instead of Blueprint Studio images.
- **Why:** the Blueprint Studio account had no credits.
- **Decided by:** John.

## 2026-12-10: Red train

- **Decision:** the train is red, a two-car top-down design, an exception to the black and green palette.
- **Decided by:** John.

## 2026-12-11: Solutions is part of Home

- **Decision:** remove the separate Solutions page. The "Solutions" menu item goes to the product line on Home, which is labelled "Solutions".
- **Why:** the page repeated Home's eight stations and added nothing.
- **Decided by:** John.

## 2026-12-11: The train stops at stations

- **Decision:** a small script parks the train at each dot and reveals that station's product details. It replaces "CSS-only sticky train"; the sticky CSS stays as the no-JavaScript fallback.
- **Why:** the stops show the product details as a visitor reaches them. The page scroll is never locked.
- **Kept out:** third-party company logos (no permission to use them).
- **Decided by:** John.

## 2026-12-11: One-page journey

- **Decision:** merge Careers and Contact into Home as stations on a zig-zag line, ending on a zoom-in map (spec §9).
- **Replaces:** the three-page site and the earlier train designs.
- **Decided by:** John, from a preview.

## 2026-12-11: Animate even when reduced motion is requested

- **Decision:** remove the `prefers-reduced-motion` override.
- **Why:** John wants every visitor to see the animation.
- **Cost:** people who turn animation off can find it uncomfortable. A gentle version was recommended and declined.
- **Decided by:** John.

## 2026-12-11: Map from OpenStreetMap

- **Decision:** draw our own SVG from an Overpass extract (about 108 KB of streets and buildings), credited under ODbL. The raw extract is not committed.
- **Rejected:** an embedded Google map or Street View images (external requests and licensing).
- **Decided by:** John.

## 2026-12-11: Real map tiles and Google Street View

- **Decision:** MapLibre with OpenFreeMap tiles under our own building, route and train, and Google's Street View embed of the front door in the Contact panel.
- **Reverses:** "no Google embed or external requests" and the hand-drawn SVG map.
- **Cost:** a visitor who gets near Contact contacts openfreemap.org and google.com. Nothing outside the site is requested before that.
- **Rejected:** CARTO tiles, which now need an API key tied to an email address.
- **Decided by:** John (Street View, a nicer map). The tile provider was Claude's pick.

## 2026-12-11: Product logos on the stations; footer merged into Contact

- **Decision:** the stations show the product logos from infomaninc.com's product pages in place of the drawn pictograms. The footer is gone and its content ends the Contact panel.
- **Reverses:** the brand-spec rule against reusing the Progress and QAD art.
- **Note:** Progress, DataDirect and QAD are other companies' trademarks. HRDESK shows the flexHR logo, as their page does.
- **Decided by:** John.
