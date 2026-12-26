"""Compare two estimate quotes line by line."""
from dataclasses import dataclass
@dataclass
class LineItem:
    label: str
    amount_cents: int
def _index(items):
    out = {}
    for item in items:
        key = str(item.label).strip().lower()
        out[key] = out.get(key, 0) + int(item.amount_cents)
    return out
def compare_quotes(quote_a, quote_b):
    """Return rows for the union of labels: {label, a_cents, b_cents, delta_cents} where delta = b - a, sorted by label."""
    a, b = _index(quote_a), _index(quote_b)
    rows = []
    for label in sorted(set(a) | set(b)):
        rows.append({"label": label, "a_cents": a.get(label, 0), "b_cents": b.get(label, 0),
                     "delta_cents": b.get(label, 0) - a.get(label, 0)})
    return rows
def total_delta_cents(quote_a, quote_b):
    return sum(int(i.amount_cents) for i in quote_b) - sum(int(i.amount_cents) for i in quote_a)
def biggest_increase(quote_a, quote_b):
    rows = [r for r in compare_quotes(quote_a, quote_b) if r["delta_cents"] > 0]
    return max(rows, key=lambda r: r["delta_cents"]) if rows else None
def only_in(quote_a, quote_b):
    """Labels present in quote_b but missing from quote_a."""
    a, b = _index(quote_a), _index(quote_b)
    return sorted(set(b) - set(a))
