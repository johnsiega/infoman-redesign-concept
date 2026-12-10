# Validation

Measured on 2026-12-11 against a local `astro preview` at the base path. The live URL was then loaded in Chromium, Firefox and WebKit: title, noindex, banner and the Contact Us scroll worked, with no console errors or failed requests.

## Before and after

"Before" is the public baseline of infomaninc.com in `DEVELOPMENT_PROCESS.md` §9. "After" is this concept.

| | Before | After |
|---|---|---|
| Homepage transfer | about 4.8 MB | 175,949 bytes (budget 500,000) |
| Homepage requests | about 80 | 9 |
| Console errors | 8 or more on the homepage | 0 |
| Sideways scroll at 375 px | Contact, Events and Partners (3 of 12 pages checked) | none |
| Headings and alt text | missing h1 and alt text | one h1, no serious or critical axe issues |

The two sites are not the same size: the concept is one page, so this compares page quality, not feature coverage.

## Test results

- Unit tests: 29 of 29.
- Browser tests: 152 of 152, in Playwright's Chromium, Firefox and WebKit. Accessibility, weight, link and host checks run in Chromium only.

## About `robots.txt`

Crawlers read `robots.txt` only at the host root, so on a GitHub Pages project path this file is ignored. The guard that actually works is the `noindex, nofollow` meta tag on every page.

## Acceptance report

```text
Acceptance scope:   the one-page site
Environment / URL:  local astro preview on 4321 and dev server on 4322
Viewports:          automated at 375 and 1280 px in Chromium, Firefox and WebKit; screenshots of Chromium at 375x812 and 1280x720
Paths exercised:    menu links scrolling down the line, train at the start, stations and end, map with contact details, no JavaScript, reduced motion
Passed:             every automated test; no console errors in the screenshot run
Repaired:           hero cut off at 720 px height, map label over the street name, office hidden behind contact details on phones
Accepted trade-off: the site animates even when reduced motion is requested (DECISION_LOG, 2026-12-11)
Remaining issues:   the feel of the motion has not been judged by hand on the rebuilt site; no real phone tested
Evidence:           npm test output, 2026-12-11
```
