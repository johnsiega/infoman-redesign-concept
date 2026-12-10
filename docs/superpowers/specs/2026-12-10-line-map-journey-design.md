# Line Map journey: design spec

**Status:** design approved by John in chat on 2026-12-10, section by section. This spec covers the merged direction for option A.

**Mockup:** `design/drafts/line-map/{home,solutions,careers,contact}.html`, with `style.css` and `menu.js`. The mockup is the visual reference for the Astro build, and its CSS can be ported almost as it is.

**Supersedes:** the navy v0 in `src/pages/index.astro` and the token table in `docs/brand-spec.md`.

## 1. Direction

The Line Map is the base. The Front Page provides the pop, and uses it in one place only.

- **Base, from draft 02 "The Line Map" (Vignelli signage).** John's reason: it's easier to read. The 8 product lines become stations on a green line.
- **Pop, from draft 04 "Front Page" (Businessweek cover).** The words "Your Total Solution Provider" (their logo tagline) set heavy and condensed. TOTAL sits on a green block and SOLUTION on a blue block.
- **The hero is toned down.** It's about half the cover scale, `clamp(2.75rem, 9vw, 7rem)`, which was John's choice.
- **Home is one journey down the page.** The hero comes first. The line then runs from "What we offer?" through 8 stations, a "What we do?" interchange and a "Who we serve?" stop, and ends at the "Contact Us?" terminus. Those four headings are copied word for word from their homepage.
- **A train rides the line as you scroll.** It works the same in Chromium, Firefox and WebKit.
- **The other pages share the shell.** Solutions, Careers and Contact use the same masthead and sign bar, with a page title in the cover face and no hero. Solutions shows the line as a static green line, with no train.

## 2. Page structure

**Shell, on every page:**
1. Skip link.
2. Concept banner.
3. Masthead: the logo, plus "Progress and QAD software distributor" on the right at ≥ 48em.
4. Green sign bar `<nav id="main-nav" aria-label="Main">`. On phones it collapses behind the "Menu" button.
5. `<main id="main">`.
6. Footer: address, two phones, sales email, the official-site link, and the credit line.

**Home `main`:**

| # | Block | Contents | Hook |
|---|---|---|---|
| 1 | Hero | Kicker "Information Managers, Inc.", h1 "Your / Total / Solution / Provider.", their meta description as the lead, their about sentence, and two buttons that jump down the page: See our solutions → `#offer`, and Contact sales → `#contact-us`. In-page anchors mean Home never links to a page that hasn't been built yet; the mockup links across pages only because it has all four. | `data-section="hero"` |
| 2 | Journey grid | Track column with the trail and train, then the stops column | `.journey` |
| 2a | Stop "What we offer?" | `<ol>` of 8 stations. Each has a pictogram, number 01–08, the line name as h3, the product name, and a one-sentence summary | `data-section="products"`, `li[data-product]` |
| 2b | Interchange "What we do?" | 4 services, each with its sentence from `services.php` | `data-section="services"` |
| 2c | Stop "Who we serve?" | The 6 client names from their homepage | `data-section="clients"`, `li[data-client]` |
| 2d | Terminus "Contact Us?" | A black block with the sales sentence, two `tel:` links and the sales `mailto:`. It has no button, because the contact details are already in the block. | `data-section="contact"` |

**Other pages:**
- **Solutions:** the page head has h1 "Solutions" on a green block and their meta description. Below it is the same "What we offer?" `<ol>` of stations, inside `.journey--static`, which has no trail and no train. The stations are not links.
- **Careers:** the page head has h1 "Careers" and their first careers sentence. The 4 groups come next as `h2[data-group]` sign headings, alternating green and blue, then the 9 openings as `li[data-job]`. Last is the apply box with `mailto:admin@infomaninc.com`.
- **Contact:** the page head has h1 "Contact Us" and their thank-you sentence. Below it are two cards: the office address in `<address>` with "Open in Google Maps" (a search link, not an iframe), and the Sales Team phones and email.

**Changed 2026-12-11 (John):** the separate Solutions page is removed; the "Solutions" menu item goes to `/#offer` on Home.

## 3. The train (works the same in every browser, with no JS)

It uses only `position: sticky` and `overflow: clip`. Both are supported in Chromium, Firefox 81 and later, and Safari 16 and later. It doesn't rely on `animation-timeline` or any scroll events.

```css
.journey { display: grid; grid-template-columns: var(--track-w) minmax(0, 1fr); }
.track   { position: relative; overflow: clip; }              /* clip, never hidden: hidden breaks sticky */
.track::before { /* grey line, full height: the line ahead */ }
.trail   { position: sticky; top: 50vh; height: 0; z-index: 1; }
.trail::before { /* green bar, 400vh tall, bottom: 0, so it covers the line behind the train */ }
.train   { position: sticky; top: calc(50vh - var(--train) / 2); z-index: 3; }
```

**How it behaves:**
- The trail and train both stick to the middle of the screen, inside the track.
- The track is the grid cell beside the stops, so they start at the top of the line and stop at its bottom.
- `overflow: clip` hides the part of the green bar above the track.
- The result: green behind the train, grey ahead, and the train parks beside the terminus.

**Layering:**
- Station dots are `::before` on each `li.station` and `.stop__marker`, placed at `left: calc(var(--track-w) / -2 - var(--dot) / 2)` so they centre on the line.
- The z-order is grey line, then green trail (1), then dots (2), then train (3).

**Traps:**
- `.track` must stretch to the full height of its grid row. Never set `align-items: start` on `.journey`.
- An ancestor with `overflow: hidden` or `auto` breaks sticky.
- The terminus has padding, so its marker needs `margin-left: -1.25rem` to stay on the line.

**Accessibility:**
- `.track` is `aria-hidden="true"`. The stops are real headings and lists.
- Under reduced motion nothing animates. The train still moves, because the visitor is scrolling.

**Measured in the mockup (Chromium, 1280 × 800):**

| Scroll position | Train | Green above the train |
|---|---|---|
| Start | at the track top (centre y 734) | 0 px |
| Mid-scroll | centre y 400 = `innerHeight / 2` | grows |
| End | beside the terminus | — |

All 11 dots sit at the track centre (x 69). There's no sideways scroll at 375 px.

### Station stops (added 2026-12-11, approved by John)

The sticky CSS above is now the no-JavaScript baseline. A small script on Home adds `.journey--stops`:

- **Stop:** the current stop is the last dot (8 stations, 3 interchanges) above 65% of the screen height. The train parks just above that dot and stays there until the next dot arrives. The page scroll is never locked.
- **Tall stations:** when the current station is taller than the screen, the train rides along the top edge until the next dot arrives.
- **Glide:** train and trail move by `transform` over 0.6 s, ease-in-out.
- **Arrival:** the dot turns green and grows, the station icon pops, the card is tinted and its details slide in. Details stay once shown, and their space is always reserved, so the page never jumps.
- **Reduced motion:** no transitions, the train jumps and every detail is shown. Without JavaScript every detail is shown too.

## 4. Visual system

| | Decision |
|---|---|
| **Ink** | `--ink #111111`, `--ink-2 #5e5e5e` for secondary text, `--rule #e2e2e2`, `--line-ahead #cfcfcf`, white ground |
| **Green** | `--green #0ec20e`. Carries **black text only** (7.86:1 with `#111`); it's never used as text colour on white (2.4:1). |
| **Blue** | `--blue #005eb8` (6.38:1 on white), `--blue-strong #004a91` on hover. It's used for links, the SOLUTION block (white text), the station numbers and the blue sign headings. |
| **Display face** | Archivo Variable at `font-stretch: 62%` and weight 900, uppercase, for the hero, page titles, the terminus title and station numbers. It comes from `@fontsource-variable/archivo/wdth.css` (latin wdth file 90,104 bytes). |
| **Text face** | Hanken Grotesk Variable at weights 400–800, from `@fontsource-variable/hanken-grotesk/wght.css` (latin 34,704 bytes). |
| **Fonts total** | About 125 KB. That's over the 120 KB line set in chat, but John confirmed keeping Archivo on 2026-12-10, because the hero depends on the width axis and the homepage stays well under 500 KB. Noto Sans is removed. |
| **Scale** | Hero `clamp(2.75rem, 9vw, 7rem)/.86`. Page title `clamp(2.75rem, 8vw, 5.5rem)`. Sign headings `clamp(1.375rem, 3vw, 1.875rem)` at weight 800. Body 17 px. |
| **Shape** | Square corners and no shadows. Rules are 1 px; section breaks are 6 px ink bars. |
| **Motion** | The sign bar flips in (0.35 s, staggered). The hero words slam in with `steps(1)` and TOTAL and SOLUTION get a 0.18 s knock; the whole sequence is under 1.1 s. Everything is off under `prefers-reduced-motion`. |
| **Dials** | Variance 6, motion 3, density 5, assets 5, brand fidelity 6 |

## 5. Art

There are 9 pictograms, made in Blueprint Studio after John approves them:

| # | Use | Subject |
|---|---|---|
| 1 | Non-life Insurance | shield |
| 2 | Cooperatives and Micro Finance | coins in a hand |
| 3 | Local Government Unit | town hall |
| 4 | ERP for Manufacturing | factory |
| 5 | Payroll Systems | payslip |
| 6 | RDBMS and Development | database cylinder |
| 7 | Data Connectivity | linked plugs |
| 8 | HRIS | ID card |
| 9 | the train | train seen from the front |

**Style:** flat transit-signage pictograms, black with one green `#0ec20e` accent, on a transparent background, square.

**Content rules:** no people, offices, client logos, text, or Infoman wordmark.

**Files:**
- They're served from `public/assets/concept-art/<name>.png`, at 160 × 160, all nine together ≤ 120 KB.
- `brand-spec.md` records each one as an AI-generated concept illustration with its prompt. They're not Infoman assets.

**On the page:**
- They use `alt=""` because the station name sits next to each one.
- The train is decorative inside the hidden track.

**If generation fails or John rejects it:** the labelled placeholder squares stay.

## 6. Content (all from infomaninc.com, read 2026-12-10)

| Item | Source | Text |
|---|---|---|
| Hero lead | homepage meta description | "Infoman or Information Managers Inc., is the Philippines Progress and QAD Software Distributor." |
| Hero body | `about.php` | The first sentence of the about paragraph |
| Sureway11 | `products/sureway.php` | "Sureway11 is an integrated non-life insurance software application designed and developed based on the local non-life insurance environment." |
| SLM | `products/slm.php` | "Savings and Loan Manager is a comprehensive software package that is specifically designed & developed to meet the need and demand of cooperatives, SLAI and Lending Institution." |
| RISE LGU | `products/rptas.php` | "RISE LGU is a comprehensive software solution that provides revenue-generating information, financial management, governance, and administration systems for local government units." |
| QAD | `products/erp_supply_chain.php` | Their heading joined to their sentence: "QAD Manufacturing/Supply Chain Solutions is the best-of-breed supply chain-enabled enterprise resource planning (ERP) solution." |
| HRDESK | `products/hrdesk.php` | The HRMS paragraph: "Covers the administrative human capital tasks of employees' service records, benefits entitlement, payroll processing, tax, retirement and other statutory requirement compliance." That page's body is flexHR copy under the HRDESK title, so this is the closest line about payroll. |
| Progress | `products/progress.php` | "Information Managers, Inc. (INFOMAN) is the authorized distributor of Progress products and services in the Philippines." |
| DataDirect | `products/data_direct.php` | "Progress ® DataDirect ® offers unique data connectivity solutions for enterprises needing to better integrate data across Relational, Big Data and Cloud databases." |
| flexHR | `products/flexhr.php` | "flexHR® is a versatile, user friendly and integrated Human Capital Management System that empowers the management of your organization's Human Capital efficiently and effectively." |
| Services | `services.php` | Infoman Services (the "We help our clients…" sentence), Consulting Services, Training Services, and Customer Support (their "Support Services" sentence) |
| Clients | homepage | Pacific Union Insurance Company, Mercury Group of Companies, EasyCash Lending Company Inc., City of San Fernando Pampanga, CafeFrance Group, Manila Bulletin |
| Careers | `careers.php` | Sales: Sales And Marketing Staff. ERP: ERP Business Analyst / Functional Consultant. Application Development: Project Manager, Business Consultant, Jr Project Manager, Programmer / Systems Developer, Systems Analyst, Technical Writer. Trainee: OJT. Apply to admin@infomaninc.com. |
| Contact | `contactus.php` | Suite 704 State Condominium 1, 186 Salcedo St. Legazpi Village, Makati City, Metro Manila 1229, Philippines. Phones (632) 8 843-1786 and (632) 8 843-6581. sales@infomaninc.com |

Their menu writes "Human Resources Information Systems(HRIS)" with no space. The station heading adds a space before "(HRIS)". That is a typographic fix, recorded here.

### Station details (added 2026-12-11, approved by John)

Copied from each product page. Payroll Systems has none: `hrdesk.php` shows flexHR's text.

| Station | Details | Source |
|---|---|---|
| Non-life Insurance | BIR and IC Compliance (BIR Approved); Web Based Modules; Paperless Approval Process; Consolidated Financials | `products/sureway.php` |
| Cooperatives and Micro Finance | Real-Time access to transaction; Fully Integrated modules that eliminate data re-entry; Database Audit Trail Features; More than 50 reports available | `products/slm.php` |
| Local Government Unit | Real Property Tax Assessment System; Business Permit & License System; Revenue Collection System; Budget and Expense Monitoring System | `products/rptas.php` |
| ERP for Manufacturing | Automotive; Consumer Products; Electronics; Food and Beverage; Industrial Products; Life Sciences | `products/erp_supply_chain.php` |
| RDBMS and Development | Flexible frontend tooling; Modern, reliable, scalable and secure backend; Leading data connectivity capabilities | `products/progress.php` |
| Data Connectivity | ODBC; JDBC; ADO.NET; OData | `products/data_direct.php` |
| HRIS (flexHR) | Attendance and shift with embedded heuristics artificial intelligence; Wage cost integration to other 3rd party GL system; Unlimited levels of approver in route | `products/flexhr.php` |

## 7. Testing

- **Existing guards stay as planned:** safeguards, console, hosts, mobile, a11y, weight, links, nav, footer and pages.
- **New `tests/e2e/train.spec.ts`, on Home at 1280 × 800.** It measures:
  - **train centre:** from `.train`'s `getBoundingClientRect()`;
  - **green length:** `trail.top − track.top`, because the green bar is a pseudo-element.

  It asserts:

  | Point | Assertions |
  |---|---|
  | Start | green ≤ 1 px |
  | Middle of the track | train on screen, and green length greater than at the start |
  | Every 40 px down the line | train fully on screen (added 2026-12-11) |
  | End of the page | train bottom ≤ track bottom + 1 |

  **Red run:** the same markup without the sticky rules.
- **Journey order, in `pages.spec.ts`:** the stops come in the order products, services, clients, contact. Each station has a number, an h3 and a summary, and station images have `alt=""`.
- **Three browsers.** Playwright projects for chromium, firefox and webkit.
  - All three run safeguards, console, mobile, nav, footer, pages and train.
  - Only chromium runs a11y, weight, links and hosts.
  - CI installs all three browsers.

## 8. Out of scope

- Product detail pages: option C.
- Any scroll-linked CSS (`animation-timeline`): it isn't needed.
- A dark mode.
- Contact forms.

## 9. One-page journey (2026-12-11, approved by John from `design/drafts/line-map/journey-preview.html`)

This section replaces §2 (page structure), §3 (the train) and the motion row of §4 wherever they differ.

- **One page.** Careers and Contact are sections of Home; their separate pages are removed. The menu links scroll to them.
- **Menu:** a sticky bar with all four links at every width. Clicking one scrolls there over about 1.3 s, so the train is seen travelling.
- **Hero:** left-aligned and staggered as before. It blurs as you scroll past.
- **Line:** a transit-map zig-zag. The train starts behind the word "Solutions", comes out as you scroll, and parks on each station's dot until the next one reaches 65% of the screen.
- **Stations:** the 8 product lines, then What we do?, Who we serve? and Careers. They alternate left and right, without boxes, slide in when the train arrives and blur as they leave.
- **Contact:** a map fills the screen and zooms in on State Condominium I while the train drives down Salcedo Street. The contact details slide in beside it.
- **Map:** MapLibre with OpenFreeMap tiles, credited, with the building and the train's route from `src/assets/office.json` (`scripts/make-map.py`). It cannot be dragged or zoomed, so the page scroll never gets stuck on it. The Contact panel shows Google Street View of the front door. Both load only when Contact is near.
- **Footer:** none. The Contact panel ends with the official site and the credit.
- **Station pictures:** each product's logo from infomaninc.com.
- **Motion setting:** the site animates fully even when the visitor's system asks for reduced motion. John chose this on 2026-12-11, knowing it ignores an accessibility preference.
- **Without JavaScript:** every section shows, with a straight line and no train.
