# Lowtide · Black Friday deals measured against their real usual price

[![make.fun bounty](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/tinhdowoss/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/tinhdowoss/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

An entry for make.fun's [Black Friday deal finder bounty](https://make.fun/bounty/black-friday-deal-finder-01):
a static deal finder for shoppers that runs from its own files on a desktop or a phone, with no network requests.

![Lowtide](screenshots/1-board.jpg)

## What it does

- **128 Black Friday / Cyber Monday deals**, 191 store prices at 78 stores, read on 28 Nov 2026 between
  17:19 and 17:22 UTC from a dated deals list that names each store, and, for 23 prices, from the store's own
  product page. Each deal shows its product, store, a link to the product at that store, sale price, usual price,
  discount, when the price was checked and where it was read.
- **An honest verdict on each deal**: *New low*, *Strong price*, *Routine sale* or *Inflated*. The usual price a
  store prints is not trusted alone: Lowtide takes the lowest usual price any store (or the store page, or a
  second deals list) quoted, and measures the real cut against it. Stores that print a higher usual price are
  flagged.
- **Search, filters and sorting**: free-text search, category, store, minimum discount and verdict, each with live
  counts; sort by tide score, real cut, lowest price, dollar saving, verdict or number of stores.
- **Cross-store comparison**: every store's price for the same product side by side, cheapest first, with codes and
  conditions (Prime-only, code at checkout, price varies by size).
- The state lives in the address hash, so a filtered view can be bookmarked or shared.

## Layout

```
app/index.html            the page; its only script is one import() of js/app.js
app/js/app.js             boot: stylesheet, catalog, redraw on state change
app/js/catalog.js         ledger rows -> products with offers, verdicts and audit totals
app/js/verdict.js         fair usual price, real cut, verdict and tide score
app/js/filters.js         filters, sort orders, chip counts
app/js/search.js          free-text matching
app/js/router.js          state <-> address hash
app/js/format.js          money, percent, UTC time, escaping
app/js/render/*.js        audit strip, controls, deal board, detail panel
app/js/data/deals.js      the deal ledger
app/js/data/sources.js    sources and check times
app/css/lowtide.css       the look
main.ts                   copies app/ and screenshots/ to the output and writes dossier.json
```

Run it locally with `node serve.ts` and open http://localhost:8080. Hand it in with
`mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

Prices move quickly; the store's checkout price is the one that counts.

MIT licensed.
