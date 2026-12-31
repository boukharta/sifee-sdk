// Compare supplied rates or fetch standard token rates from SIFee.
export function compare(rates, inputTokens, outputTokens) {
  for (const n of [inputTokens, outputTokens]) {
    if (!Number.isSafeInteger(n) || n < 0) throw new RangeError('Invalid token count');
  }
  return Object.entries(rates).map(([model, pair]) => {
    if (!Array.isArray(pair) || pair.length !== 2 ||
        ![pair[0], pair[1]].every(p => Number.isFinite(p) && p >= 0)) {
      throw new RangeError('Invalid price pair');
    }
    const cost = (inputTokens * pair[0] + outputTokens * pair[1]) / 1e6;
    if (!Number.isFinite(cost)) throw new RangeError('Cost overflow');
    return [model, cost];
  }).sort((a, b) => a[1] - b[1]);
}

export function changes(before, after) {
  compare(before, 0, 0);
  compare(after, 0, 0);
  return Object.fromEntries(Object.entries(after)
    .filter(([name]) => Object.hasOwn(before, name))
    .map(([name, [a, b]]) => [name, [a - before[name][0], b - before[name][1]]]));
}

export function parsePrices(data) {
  if (data.version !== 1 || data.currency !== 'USD')
    throw new Error('Unsupported SIFee version or currency');
  if (!Array.isArray(data.prices) || data.count !== data.prices.length)
    throw new Error('Incomplete SIFee snapshot');
  const rates = {};
  for (const row of data.prices) {
    if (row.kind !== 'api') continue;
    if (![row.provider, row.model].every(s => typeof s === 'string' && s.trim()))
      throw new Error('Missing provider or model');
    const key = row.provider + ' / ' + row.model;
    if (Object.hasOwn(rates, key)) throw new Error('Duplicate offer: ' + key);
    rates[key] = [row.input, row.output];
  }
  if (!Object.keys(rates).length) throw new Error('No API offers');
  compare(rates, 0, 0);
  return {checked: data.checked, rates};
}

export async function fetchPrices() {
  const response = await fetch('https://sifee.si/api/v1/prices', {
    signal: AbortSignal.timeout(20000)
  });
  if (!response.ok) throw new Error('SIFee HTTP ' + response.status);
  return parsePrices(await response.json());
}
