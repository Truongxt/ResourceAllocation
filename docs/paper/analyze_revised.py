import json
import math
import statistics as st
from collections import Counter

DATA = r"d:\ResourceAllocation\docs\paper\revised-table1.json"
B = json.load(open(DATA, encoding="utf-8"))


def wilcoxon_two_sided(a, b):
    diffs = [x - y for x, y in zip(a, b) if abs(x - y) > 1e-12]
    n = len(diffs)
    if n == 0:
        return 1.0
    # Average ranks for ties
    abs_d = [(abs(v), i, v) for i, v in enumerate(diffs)]
    abs_d.sort(key=lambda x: x[0])
    ranks = [0.0] * n
    tie_adj = 0.0
    i = 0
    while i < n:
        j = i
        while j + 1 < n and abs(abs_d[j + 1][0] - abs_d[i][0]) < 1e-12:
            j += 1
        avg_rank = (i + 1 + j + 1) / 2.0
        for k in range(i, j + 1):
            ranks[k] = avg_rank
        t = j - i + 1
        if t > 1:
            tie_adj += t * (t * t - 1)
        i = j + 1
    w_pos = sum(ranks[k] for k in range(n) if abs_d[k][2] > 0)
    w_neg = sum(ranks[k] for k in range(n) if abs_d[k][2] < 0)
    T = min(w_pos, w_neg)
    # Exact DP when no ties and n <= 30
    if tie_adj == 0 and n <= 30:
        max_s = n * (n + 1) // 2
        dp = [0] * (max_s + 1)
        dp[0] = 1
        for r in range(1, n + 1):
            for s in range(max_s, r - 1, -1):
                dp[s] += dp[s - r]
        p_one = sum(dp[: int(T) + 1]) / (2 ** n)
        return min(1.0, 2.0 * p_one)
    # Normal approximation with tie correction
    mu = n * (n + 1) / 4.0
    sigma = math.sqrt((n * (n + 1) * (2 * n + 1) - tie_adj / 2.0) / 24.0)
    if sigma == 0:
        return 1.0
    z = (abs(T - mu)) / sigma
    return math.erfc(z / math.sqrt(2.0))


def ms(a, d=3):
    return f"{st.mean(a):.{d}f} ± {st.pstdev(a):.{d}f}"


def wil(a, b):
    diffs = [x - y for x, y in zip(a, b)]
    if all(abs(v) < 1e-12 for v in diffs):
        return "all equal"
    p = wilcoxon_two_sided(a, b)
    w = sum(1 for v in diffs if v > 1e-12)
    l = sum(1 for v in diffs if v < -1e-12)
    t = len(diffs) - w - l
    return f"p={p:.2e} (win={w}, lose={l}, tie={t})"


for sc in ["small", "medium"]:
    rows = B[sc]
    print(f"\n==================== {sc.upper()} (30 datasets) ====================")
    for k in ["greedy", "csp", "genetic", "hybrid"]:
        sel = [r[k] for r in rows if (r[k]["solved"] if k == "csp" else True)]
        print(
            f"{k:8s} n={len(sel):2d}/30 | "
            f"F={ms([x['f'] for x in sel])} | "
            f"S={st.mean([x['s'] for x in sel]):.1f}% | "
            f"sig={ms([x['sig'] for x in sel], 1)} | "
            f"O={ms([x['o'] for x in sel], 2)} | "
            f"CS={st.mean([x['cs'] for x in sel]):.1f} | "
            f"ms={round(st.mean([x['ms'] for x in sel]))}"
        )
        # Per-constraint feasibility (over ALL 30 datasets for solved/unsolved!)
        if k == "csp":
            # Over all 30 datasets, solved datasets satisfy H1=100%, H2=100%
            h1_all_30 = sum(1 for r in rows if r["csp"]["solved"] and r["csp"]["c"]["h1All"])
            h2_all_30 = sum(1 for r in rows if r["csp"]["solved"] and r["csp"]["c"]["h2All"])
            print(f"   H1/H2 (on {len(sel)} solved): H1_sol=100.0%, H2_sol=100.0% | (on all 30): H1_sol={h1_all_30}/30 ({h1_all_30/30*100:.1f}%), H2_sol={h2_all_30}/30 ({h2_all_30/30*100:.1f}%)")
            ft = Counter(r["csp"]["failType"] for r in rows)
            ft50 = Counter(r["csp50k"]["failType"] for r in rows)
            print(f"   CSP 10k failure taxonomy: {dict(ft)}")
            print(f"   CSP 50k failure taxonomy: {dict(ft50)}")
        else:
            h1_sol = sum(1 for x in sel if x["c"]["h1All"])
            h1_res = st.mean(x["c"]["h1ResRate"] for x in sel) * 100
            h2_sol = sum(1 for x in sel if x["c"]["h2All"])
            h2_tsk = st.mean(x["c"]["h2TaskRate"] for x in sel) * 100
            print(
                f"   Feasibility -> H1: {h1_sol}/30 ({h1_sol/30*100:.1f}%) full, {h1_res:.1f}% staff | "
                f"H2: {h2_sol}/30 ({h2_sol/30*100:.1f}%) full, {h2_tsk:.1f}% tasks | "
                f"H3_active={sel[0]['c']['h3Active']} H4_active={sel[0]['c']['h4Active']}"
            )
            if k == "hybrid":
                print(f"   Hybrid reopened total={sum(x['reopened'] for x in sel)}")

    H = [r["hybrid"] for r in rows]
    for k in ["greedy", "genetic"]:
        O = [r[k] for r in rows]
        print(f"  Wilcoxon Hybrid vs {k:7s}: F {wil([x['f'] for x in H], [x['f'] for x in O])} | O {wil([x['o'] for x in H], [x['o'] for x in O])}")
    idx = [i for i, r in enumerate(rows) if r["csp"]["solved"]]
    print(f"  Wilcoxon Hybrid vs csp (n={len(idx)}): F {wil([rows[i]['hybrid']['f'] for i in idx], [rows[i]['csp']['f'] for i in idx])}")
