// Offline USD estimates from caller-supplied rates per million tokens.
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
