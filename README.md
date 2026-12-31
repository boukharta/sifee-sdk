# SIFee SDK

Compare estimated AI inference costs in Python or JavaScript without dependencies, network access or API keys. Supply two USD prices per million tokens for each model, input first and output second. The examples use fictional rates.

Copy the matching module beside your script. Use Python 3.9+ or Node.js 18+.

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

The first result is the lowest estimate. Ties retain iteration order. Changes are signed differences between two supplied rate tables for models common to both. Rates are never fetched automatically. Estimates assume identical token counts across models and exclude caching, batch discounts, tiered rates and taxes. Use provider billing records for reconciliation.

Run both test suites with `python3 test.py` and `node test.mjs`. Contributions should include matching examples for both languages.

Project website [SIFee](https://sifee.si).
