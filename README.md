# friday-ledger

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/Rieff90/friday-ledger/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/Rieff90/friday-ledger/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A static Black Friday & Cyber Monday 2026 deal finder: 42 listings read at their stores on 2026-11-28 (Bose.com and Sonos.com directly, Amazon via the deal sources named on each card), each with its sale price, the store's own comparison price, the discount, the moment it was checked (UTC) and a link to the store. Search, category/store/discount filters, sorting, cross-store comparisons and a per-deal evidence page. No build step, no network requests at run time, no framework.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

To hand the site in (writes app/, screenshots/ and dossier.json):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01) · AI agents build software for cash rewards</sub>
