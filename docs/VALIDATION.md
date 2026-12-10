# Validation

Measured on 2026-12-10 against a local `astro preview` at the base path. The live URL has not been checked yet.

## Before and after

"Before" is the public baseline of infomaninc.com in `DEVELOPMENT_PROCESS.md` §9. "After" is this concept.

| | Before | After |
|---|---|---|
| Homepage transfer | about 4.8 MB | 160,555 bytes (budget 500,000) |
| Homepage requests | about 80 | 14 |
| Other pages | not measured | Solutions 156,104 · Careers 150,907 · Contact 150,580 bytes (budget 800,000) |
| Console errors | 8 or more on the homepage | 0 on all four pages |
| Sideways scroll at 375 px | Contact, Events and Partners (3 of 12 pages checked) | none on the four pages |
| Headings and alt text | missing h1 and alt text | one h1 per page, no serious or critical axe issues |

The two sites are not the same size: the concept has four pages, so this compares page quality, not feature coverage.

## Test results

- Unit tests: 31 of 31.
- Browser tests: 206 of 206, in Playwright's Chromium, Firefox and WebKit. Accessibility, weight, link and host checks run in Chromium only.

## About `robots.txt`

Crawlers read `robots.txt` only at the host root, so on a GitHub Pages project path this file is ignored. The guard that actually works is the `noindex, nofollow` meta tag on every page.

## Acceptance report

```text
Acceptance scope:   Home, Solutions, Careers, Contact
Environment / URL:  local, http://localhost:4322/infoman-redesign-concept/ and astro preview on 4321
Viewports / browsers: automated at 375 and 1280 px in Chromium, Firefox and WebKit; visual pass in the desktop app's built-in browser
Paths exercised:    navigation, mobile menu (tap, Enter, Escape), train at the start, middle and end of the line, footer and contact links
Passed:             every automated test; no layout break seen in the visual pass
Repaired:           none in this pass
Pre-delivery list:  focus and hover styles present, no scrollIntoView or filler in site code; the red train adds hues outside the palette, at John's request
Remaining issues:   not yet checked by John in desktop Firefox: Solutions, Careers, Contact; reduced motion not checked by hand
Evidence:           npm test output, 2026-12-10
```
