"""Compare supplied rates or fetch standard token rates from SIFee."""
from math import isfinite

def compare(rates, input_tokens, output_tokens):
    """Return (model, USD) pairs ordered from cheapest to most expensive."""
    for n in (input_tokens, output_tokens):
        if type(n) is not int or not 0 <= n <= 2**53 - 1:
            raise ValueError("Expected a nonnegative safe integer token count")
    rows = []
    for model, pair in rates.items():
        a, b = pair
        for price in (a, b):
            if type(price) not in (int, float) or price < 0 or not isfinite(price):
                raise ValueError("Expected a finite nonnegative price")
        cost = (input_tokens * a + output_tokens * b) / 1_000_000
        if not isfinite(cost):
            raise ValueError("Cost overflow")
        rows.append((model, cost))
    return sorted(rows, key=lambda row: row[1])

def changes(before, after):
    """Signed USD deltas per million tokens for models present in both snapshots."""
    compare(before, 0, 0)
    compare(after, 0, 0)
    return {name: (a - before[name][0], b - before[name][1])
            for name, (a, b) in after.items() if name in before}


def parse_prices(data):
    """Extract standard USD rates per million tokens from a v1 snapshot."""
    if data.get("version") != 1 or data.get("currency") != "USD":
        raise ValueError("Unsupported SIFee version or currency")
    rows = data["prices"]
    if not isinstance(rows, list) or data["count"] != len(rows):
        raise ValueError("Incomplete SIFee snapshot")
    rates = {}
    for row in rows:
        if row["kind"] != "api":
            continue
        provider, model = row["provider"], row["model"]
        if not all(isinstance(s, str) and s.strip() for s in (provider, model)):
            raise ValueError("Missing provider or model")
        key = f"{provider} / {model}"
        if key in rates:
            raise ValueError(f"Duplicate offer: {key}")
        rates[key] = [row["input"], row["output"]]
    if not rates:
        raise ValueError("No API offers")
    compare(rates, 0, 0)
    return {"checked": data["checked"], "rates": rates}


def fetch_prices():
    """Fetch the public catalog once. Network errors propagate to the caller."""
    import json
    from urllib.request import urlopen

    with urlopen("https://sifee.si/api/v1/prices", timeout=20) as response:
        return parse_prices(json.load(response))
