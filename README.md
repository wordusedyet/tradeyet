# TradeYet

Is the US stock market open? https://tradeyet.com

- `src/dates.js` holds every date: market holidays, early closes, Fed, jobs and inflation dates, earnings.
- `node check.mjs` tests the answers. `node build.mjs` rebuilds the pages.
- GitHub does both every morning. Edit files in `src/`, not the built pages.
