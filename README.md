# TradeYet

Is the US stock market open? https://tradeyet.com

- `src/dates.js` holds every date: market holidays, early closes, Fed, jobs and inflation dates, earnings.
- `node check.mjs` tests the answers. `node build.mjs` rebuilds the pages.
- GitHub does both every morning. Edit files in `src/`, not the built pages.
- `src/watchlist.txt` lists the companies whose earnings dates we track. Add a date only once the company itself confirms it.
