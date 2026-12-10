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
