# SIFee SDK

Compare AI token costs across providers using the [public SIFee price feed](https://sifee.si/api/v1/prices) or your own offline rates. No API key or third-party packages required.

## Quick start

Download the [source ZIP](https://github.com/boukharta/sifee-sdk/archive/refs/heads/main.zip) and extract it. Run the examples from the extracted directory with Python 3.9+ or Node.js 18+. For your own project, copy the matching module alongside your script.

### Python

```python
from sifee import fetch_prices, compare

snapshot = fetch_prices()
print(snapshot["checked"])
print(compare(snapshot["rates"], 10000, 5000)[:5])
```

### Node.js (.mjs)

```js
import {fetchPrices, compare} from './sifee.mjs';

const snapshot = await fetchPrices();
console.log(snapshot.checked);
console.table(compare(snapshot.rates, 10000, 5000).slice(0, 5));
```

Each call fetches one snapshot. Reuse it across estimates. Check the feed timestamp before relying on the result. Network errors and invalid prices propagate to the caller. Token counts stay local.

The examples rank five low-cost offers for 10,000 input and 5,000 output tokens. Each key combines provider and model. Only standard API rates are included. GPU rentals, plans, licenses, batch discounts and long-context rates are excluded. Filter for models that meet your requirements before comparing.

## Offline comparisons

Supply two USD prices per million tokens for each model, input first and output second. The examples below use fictional rates.

## Python

```python
from sifee import compare, changes

rates = {"A": [2, 8], "B": [3, 4]}
print(compare(rates, 10000, 5000))  # [('B', 0.05), ('A', 0.06)]
print(changes(rates, {"B": [2, 6]}))  # {'B': (-1, 2)}
```

## JavaScript

```js
import {compare, changes} from './sifee.mjs';

const rates = {A: [2, 8], B: [3, 4]};
console.log(compare(rates, 10000, 5000)); // [['B', 0.05], ['A', 0.06]]
console.log(changes(rates, {B: [2, 6]})); // {B: [-1, 2]}
```

The first result is the lowest estimate. Ties retain iteration order. Changes are signed differences between two supplied rate tables for models common to both. Only the explicit fetch functions access the network. Estimates assume identical token counts across models and exclude caching, batch discounts, tiered rates and taxes. Use provider billing records for reconciliation.

Run both test suites with `python3 test.py` and `node test.mjs`. Contributions should include matching examples for both languages.

Project website [SIFee](https://sifee.si).
