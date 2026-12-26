import sys; sys.path.insert(0, "tools")
from quote_compare import LineItem, compare_quotes, total_delta_cents, biggest_increase, only_in
A = [LineItem("Labor", 10000), LineItem("Parts", 5000)]
B = [LineItem("labor", 12000), LineItem("Parts", 5000), LineItem("Travel", 1500)]
def test_compare_merges_case_insensitively():
    rows = {r["label"]: r for r in compare_quotes(A, B)}
    assert rows["labor"] == {"label": "labor", "a_cents": 10000, "b_cents": 12000, "delta_cents": 2000}
    assert rows["parts"]["delta_cents"] == 0
    assert rows["travel"]["a_cents"] == 0
def test_totals_and_biggest():
    assert total_delta_cents(A, B) == 3500
    assert biggest_increase(A, B)["label"] == "labor"
    assert biggest_increase(B, A) is None or biggest_increase(B, A)["delta_cents"] > 0
def test_only_in():
    assert only_in(A, B) == ["travel"]
    assert only_in(B, A) == []
