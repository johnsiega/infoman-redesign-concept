# Brand spec: Infoman redesign concept

> This is an unofficial redesign concept. Everything here is taken from infomaninc.com as it was on 2026-12-10, observed passively and read-only.
> Status: Design Read and tokens confirmed by John on 2026-12-10 (skill Checkpoint 1).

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

| Question | Answer |
|---|---|
| Narrative role | The hero introduces them. The grids that follow are reference material: products, services and clients. The contact band closes. |
| Viewing distance | Phone at arm's length, and a laptop at 1 m. Body text is 16 px, with 44 px tap targets. |
| Visual temperature | Authoritative and calm: navy ink, white ground, and one bright green signature. |
| Capacity | Their homepage today holds 8 products, 4 services, 6 clients and 1 contact block. All of it fits in five sections without truncating. |

## 4. Design Decisions (tokens)

The tokens come from their own colours, and no style recipe is used. The skill's catalogue says not to impose a recipe when the client's own brand assets exist.

| Role | Token | Value | Source and use | Contrast |
|---|---|---|---|---|
| Brand green | `--color-brand` | `#0ec20e` | Sampled from logo3.png. Used for stripes, rules and the footer accent, **never for text on white** | 2.40 on white (decorative only) · 5.70 on navy |
| Green text | `--color-brand-text` | `#0b7d0b` | Brand green darkened for text and small labels | 5.31 on white |
| Action blue | `--color-action` | `#005eb8` | Their card blue. Used for links, buttons and focus | 6.38 on white |
| Action blue, hover | `--color-action-strong` | `#004a91` | | 8.79 on white |
| Ink | `--color-ink` | `#1c2733` | Body and headings | 15.14 on white |
| Muted ink | `--color-ink-muted` | `#4a5867` | Secondary text | 7.28 on white · 6.72 on ground |
| Surface | `--color-surface` | `#ffffff` | Page | |
| Ground | `--color-ground` | `#f3f6f9` | Alternate section band, which echoes their `#f7f7fa` | |
| Navy band | `--color-navy` | `#0b2f4f` | Footer and contact band. Close to their link navy `#305874`, but deeper | White 13.69 · `#c9d6e3` 9.27 |
| Rule | `--color-rule` | `#d5dde6` | Card borders and dividers | |

The magenta `#ce0058` of their "News and events" label is dropped, because News and events are not in option A. This keeps the palette to two brand colours.

**Typography**
- **Noto Sans** is the successor to the Droid Sans they use today. It's self-hosted from `@fontsource-variable/noto-sans`, latin subset only, with weights 400–700 from one variable file. The fallback stack is `"Noto Sans", system-ui, "Segoe UI", Roboto, Arial, sans-serif`.
- Its byte size is checked at install against the 500 KB budget. If the file is over 60 KB, the plan falls back to the system stack.
- **Scale:** a 1.25 ratio from 16 px. The sizes are 13, 16, 20, 25, 31 and 39 px, and the hero `h1` is `clamp(31px, 5vw, 49px)`.
- **Weights:** 400 for body text, 600 for card titles, and 700 for headings.
- **Line height:** 1.6 for body text and 1.2 for headings.
- **Measure:** text blocks are at most 68 characters wide.

**Spacing:** a 4 px base, with the steps 4, 8, 12, 16, 24, 32, 48, 64 and 96. Sections are padded 64 px on desktop and 48 px on phones. The container is at most 72 rem wide, with a 16 px gutter on phones and 24 px on larger screens.

**Radius:** small and sharp, to read as institutional. Cards are 4 px and buttons 4 px. There are no pills.

**Shadow:** borders come first.
- Level 0 has no shadow, only a 1 px `--color-rule` border.
- Level 1 is `0 1px 2px rgb(11 47 79 / .08)`, used on cards when hovered.
- Nothing goes above level 1.

**Motion:** `150ms ease-out` on colour, underline and border changes only. The mobile menu opens instantly, with no slide. Everything is disabled under `prefers-reduced-motion: reduce`.

**Focus:** a 3 px `--color-action` outline with a 2 px offset, on every interactive element.

## 5. Homepage composition (for the v0)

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
