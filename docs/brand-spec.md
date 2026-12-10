# Brand spec: Infoman redesign concept

> This is an unofficial redesign concept. Everything here is taken from infomaninc.com as it was on 2026-12-10, observed passively and read-only.
> Status: Line Map journey, approved 2026-12-10, see `docs/superpowers/specs/2026-12-10-line-map-journey-design.md`

## 1. Redesign brief

```text
Mode:            Redesign · Overhaul
Preserve:        the INFOMAN logo (unmodified), its green; the blue of the current cards; the question-style
                 section names ("What we offer?", "What we do?", "Who we serve?", "Contact Us?"); their
                 nav labels and order; their copy, product names and client names, word for word
Improve:         11 px body text up to 16 px; no <h1> up to exactly one per page; low-contrast grey
                 nav text; sideways scroll at 375 px; small tap targets; about 4.8 MB down to ≤ 500 KB
Remove:          the image slider (Progress and QAD marketing art, not Infoman's own); outside
                 trackers and fonts; Google site search; dead social links (Google+, bare twitter.com
                 and youtube.com); the 2,550 px QAD logo PNG
Protected:       logo pixels; nav labels (Home, Solutions, Careers, Contact Us); product names and order;
                 phone, email and address text; the apply and sales addresses
Highest risk:    looking official enough to be taken for their site. Mitigated by the concept banner,
                 the "(Concept)" title, noindex, and the official-site link on every page
Rollback:        disable Pages or make the repo private on the same day if Infoman objects
```

## 2. Design Read

_Superseded by the Line Map design spec; kept as a record of the navy v0._

```yaml
Design Read:
  artifact: four-page corporate marketing site (B2B software distributor)
  audience: Infoman's management first; then IT and operations buyers at Philippine
            insurers, co-ops, LGUs and manufacturers, often reading on phones
  visual-language: institutional B2B, structured and data-plain, with a crisp brand stripe;
                   a confident Philippine enterprise vendor, not a startup
  mode: overhaul
  visual-variance: 4    # stable 12-column grid, with one asymmetric move: the hero's text-heavy left column
  motion-intensity: 2   # only state feedback (hover, focus, menu); no reveals, no slider
  information-density: 5  # keep everything their homepage says above the fold today, just legible
  asset-dependence: 3   # the logo is the only image we own; type and structure carry the page
  brand-fidelity: 6     # keep the logo, green, blue and question headings; drop the rest
```

**How the dials change what gets built:**
- **Variance 4:** sections alternate between a full-width band and a contained grid. Nothing is placed off the grid.
- **Motion 2:** the site uses colour and underline transitions of 150 ms and nothing more. `prefers-reduced-motion` turns even those off.
- **Density 5:** the 8 product lines show as a 4 × 2 grid on desktop, 2 × 4 on tablet, and a single column on phones. Each card has a title and a one-line summary.
- **Assets 3:** there's no hero photo. The hero is typographic, using their own sentence about who they are. Where an image would help, the v0 shows a labelled placeholder rather than stock art.
- **Fidelity 6:** green appears as a 4 px stripe on the header and section rules, matching their green nav bar. Blue is the action colour.

## 3. Positioning (homepage)

_Superseded by the Line Map design spec; kept as a record of the navy v0._

| Question | Answer |
|---|---|
| Narrative role | The hero introduces them. The grids that follow are reference material: products, services and clients. The contact band closes. |
| Viewing distance | Phone at arm's length, and a laptop at 1 m. Body text is 16 px, with 44 px tap targets. |
| Visual temperature | Authoritative and calm: navy ink, white ground, and one bright green signature. |
| Capacity | Their homepage today holds 8 products, 4 services, 6 clients and 1 contact block. All of it fits in five sections without truncating. |

## 4. Design Decisions (tokens)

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

## 5. Homepage composition (for the v0)

_Superseded by the Line Map design spec; kept as a record of the navy v0._

1. **Concept banner.** This is a narrow navy strip with small text, and it's always first.
2. **Header.** The logo at 180 × 36 (half its natural size, so it stays sharp on 2× screens) sits left, with the nav right. The header has a 4 px green bottom stripe.
3. **Hero.** It's typographic and on a white ground.
   - **Heading:** the `h1` is "Information Managers, Inc."
   - **Lead:** their own line, "Infoman … is the Philippines Progress and QAD Software Distributor."
   - **Body:** their "For more than 25 years…" paragraph from Who We Are, quoted verbatim.
   - **Actions:** "See our solutions" and "Contact sales".
4. **What we offer?** The 8 product lines appear as cards in their menu order, on a ground band.
5. **What we do?** The 4 services.
6. **Who we serve?** The client names they list are set as a typographic list, with no logos, because we don't have permission to use them.
7. **Contact Us?** A navy band with both phone numbers and the sales email.
8. **Footer.** The address, phones and email, the official-site link, and "Content © Information Managers, Inc. Redesign concept by John Cedrick Siega."

**Assumptions to confirm at v0:**
- Their slider images aren't reused, because they're Progress and QAD marketing, not Infoman's own.
- "For more than 25 years" is quoted as their claim. Their site doesn't date it.

## 6. Assets

| Asset | Path | Size | sha256 | Source | Notes |
|---|---|---|---|---|---|
| INFOMAN logo | `public/assets/infoman-brand/logo3.png` | 360 × 72, 6,353 bytes | `04c158243f4aec8672946f990b970a07a05e4d0e37061067d18745d46e83066d` | https://www.infomaninc.com/assets/img/logo3.png | Copied unmodified. Green `#0ec20e` and near-black `#252725` on a transparent background. **It's low resolution, so a vector version is needed from Infoman. Do not redraw it.** Serve it with a plain `<img>`, never through `astro:assets`. |

## 7. Content sources

| Page | URL | Used for |
|---|---|---|
| Home | https://www.infomaninc.com/ | Nav labels, product menu, services, client names, sales contacts, the meta description line |
| Who We Are | https://www.infomaninc.com/about.php | The hero paragraph |
| Products | https://www.infomaninc.com/products/sureway.php, https://www.infomaninc.com/products/slm.php, https://www.infomaninc.com/products/rptas.php, https://www.infomaninc.com/products/erp_supply_chain.php, https://www.infomaninc.com/products/hrdesk.php, https://www.infomaninc.com/products/progress.php, https://www.infomaninc.com/products/data_direct.php, https://www.infomaninc.com/products/flexhr.php | Product summaries |
| Services | https://www.infomaninc.com/services.php | The 4 services |
| Contact | https://www.infomaninc.com/contactus.php | Address, phones, sales email and the Contact page intro |
| Careers | https://www.infomaninc.com/careers.php | Job titles, the apply address and the three sentences on the Careers page |

## 8. Concept art

AI-generated concept illustration, hand-written as SVG by Claude (Claude Sonnet 5.5) on 2026-12-10, with no image prompt. Not an Infoman asset.
This replaces the Blueprint Studio images in design spec §5, which were skipped because the account had no credits.
Style: flat transit-signage pictograms, black `#111` with one green `#0ec20e` accent and white cut-outs, transparent background, square.

| File | Subject | Bytes |
|---|---|---|
| `public/assets/concept-art/sureway.svg` | shield | 240 |
| `public/assets/concept-art/slm.svg` | coins over an open hand | 317 |
| `public/assets/concept-art/rptas.svg` | town hall with columns and a flag | 266 |
| `public/assets/concept-art/erp-supply-chain.svg` | factory with a sawtooth roof and chimney | 237 |
| `public/assets/concept-art/hrdesk.svg` | payslip with a peso sign | 279 |
| `public/assets/concept-art/progress.svg` | database cylinder | 295 |
| `public/assets/concept-art/data-direct.svg` | two plugs with data sparks | 272 |
| `public/assets/concept-art/flexhr.svg` | employee ID card | 372 |
| `public/assets/concept-art/train.svg` | red two-car train seen from above, nose pointing down the line | 1757 |

The train is red (`#d62f3a`, white keyline) at John's request, an exception to the black and green palette.

## Product logos (added 2026-12-11, replacing the drawn pictograms)

Copied unmodified into `public/assets/product-logos/`. Each belongs to its owner.

| File | Source | SHA-256 |
|---|---|---|
| `sureway.png` | https://www.infomaninc.com/assets/img/logo/non%20life%20ensurance.png | `a3776dfd2002a73e6e0923b588628dd3a2ffead12165ef1c474c976fd30b2b02` |
| `slm.jpg` | https://www.infomaninc.com/assets/img/SLMLOGO89.jpg | `e60f3c96ddac7f858bb84a41f299c4e45a88eeb09e44158328ae9e077e85555d` |
| `rptas.jpg` | https://www.infomaninc.com/assets/img/riseLGU2.jpg | `2d02a4d426b4b764a346c5c2501bac9cd0ffa771b7aaeadd440535636c7e0e1c` |
| `erp-supply-chain.png` | https://www.infomaninc.com/assets/img/qad_logo.png | `529c7bb91e9250be29752462e7a369281b07f59af9e4800a1cc941113e345cb5` |
| `flexhr.png` | https://www.infomaninc.com/assets/img/software_customer1/flexhr.png | `ce7651c836dff712d473d9566fb80b4e126142b623b801004059c8680fa06743` |
| `progress.png` | https://www.infomaninc.com/assets/img/progress_logo.png | `fe53194401e3a648225e574961c0b698f4350eabc9160719cea4e6fcb87d5990` |
| `data-direct.gif` | https://www.infomaninc.com/assets/img/datadirect_t5.gif | `bc70cf5456e5cae6e064a85ec05bf340f7fe71a87ee215ace4e515a2d0733751` |
