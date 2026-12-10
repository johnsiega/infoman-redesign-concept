# Validation

Measured on 2026-12-11 against a local `astro preview` at the base path. The numbers below are for the version with the map tiles and logos, which had not been checked on the live URL when this was written.

## Before and after

"Before" is the public baseline of infomaninc.com in `DEVELOPMENT_PROCESS.md` §9. "After" is this concept.

| | Before | After |
|---|---|---|
| Homepage transfer | about 4.8 MB | 303,483 bytes on load (budget 500,000) |
| Homepage requests | about 80 | 10 on load |
| Console errors | 8 or more on the homepage | 0 |
| Sideways scroll at 375 px | Contact, Events and Partners (3 of 12 pages checked) | none |
| Headings and alt text | missing h1 and alt text | one h1, no serious or critical axe issues |

The two sites are not the same size: the concept is one page, so this compares page quality, not feature coverage.

## Test results

- Unit tests: 31 of 31.
- Browser tests: 159 of 159, in Playwright's Chromium, Firefox and WebKit. Accessibility, weight, link and host checks run in Chromium only. Tests answer for the map and Street View hosts themselves.
- Not in the numbers above: reaching Contact also loads the map library (about 300 KB plus a 150 KB worker, compressed), map tiles and Google Street View.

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
