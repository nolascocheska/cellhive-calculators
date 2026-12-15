# Cellhive Calculators

Free pricing and profit calculators for small business owners: Etsy fees, house cleaning prices, cake pricing, dog walking rates, reseller profit, freelance hourly rates, rideshare earnings, photography sessions and salon services.

**Live site:** https://nolascocheska.github.io/cellhive-calculators/

- Every calculator runs in the browser. No accounts, cookies or tracking.
- All the math is in `site/assets/calcs.js` and covered by `tests/calcs.test.js`.
- Each page's worked example is generated from that same code at build time.

## Develop

```bash
node --test tests/calcs.test.js   # run the tests
python3 site_src/build.py         # build the site into site/
```

Every push to `main` runs the tests, rebuilds the site and publishes it with GitHub Pages. If a test fails, nothing is published.

## Add a calculator

1. Add a pure function to `site/assets/calcs.js`.
2. Add tests with hand-worked numbers to `tests/calcs.test.js`.
3. Add a page entry (inputs, outputs, explanation, example, FAQs) to `site_src/pages.py`.
4. Run the tests and the build, then push.

The calculators give estimates to help with planning. They aren't tax, legal or financial advice.
