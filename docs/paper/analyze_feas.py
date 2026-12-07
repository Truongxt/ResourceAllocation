import json, sys, statistics as st
from scipy.stats import wilcoxon
F = json.load(open('feasibility.json'))
B = json.load(open('baselines-raw.json'))
algos = ['greedy', 'csp', 'genetic', 'hybrid', 'hybridEq']
def mean(a): return sum(a) / len(a) if a else float('nan')
def sd(a):
    m = mean(a); return (mean([(v - m) ** 2 for v in a])) ** .5 if a else float('nan')
for scale, rows in F.items():
    n = len(rows)
    print(f'\n=== {scale} (n={n}) ===')
    print('data: leave periods total', sum(r['data']['leavePeriods'] for r in rows), ' dependencies total', sum(r['data']['dependencies'] for r in rows))
    # reproduction check vs baselines-raw
    if scale in B and n == len(B[scale]):
        bad = 0
        for r, b in zip(rows, B[scale]):
            for k in ['greedy', 'csp', 'genetic', 'hybrid']:
                if abs((r[k]['f'] or 0) - (b[k]['f'] or 0)) > 1e-3 and not (k == 'csp' and not r[k]['solved']):
                    bad += 1
        print('REPRO mismatches vs baselines-raw (fitness, tol 1e-3):', bad)
    for a in algos:
        ok = [r[a] for r in rows if r[a]['solved']]
        ns = len(ok)
        f = [x['f'] for x in ok]; s = [x['s'] for x in ok]; sig = [x['sig'] for x in ok]; o = [x['o'] for x in ok]
        cs = [x['cs'] for x in ok]; ms = [x['ms'] for x in ok]
        h1ok = sum(1 for x in ok if x['h1'] == 0)
        h2ok = sum(1 for x in ok if x['h2'] == 0)
        h2pairs = mean([x['h2'] / (20 if scale == 'small' else 100) * 100 for x in ok])
        h3 = sum(x['h3'] for x in ok); h4 = sum(x['h4'] for x in ok)
        print(f'{a:9s} solved {ns}/{n} | f {mean(f):.3f}±{sd(f):.3f} s {mean(s):.1f} sig {mean(sig):.1f}±{sd(sig):.1f} o {mean(o):.2f}±{sd(o):.2f} cs {mean(cs):.1f} ms {mean(ms):.0f}'
              f' | H1 ok {h1ok}/{ns} | H2 ok {h2ok}/{ns} (viol tasks {h2pairs:.1f}%) | H3 viol {h3} H4 viol {h4}')
    # CSP failures
    fails = [r['csp'] for r in rows if not r['csp']['solved']]
    from collections import Counter
    print('CSP failures:', dict(Counter(x.get('reason') for x in fails)), '| msgs:', dict(Counter(x.get('msg') for x in fails)))
    # Wilcoxon on all 30 for non-CSP
    def w(a, b, key='f', label=''):
        xs = [r[a][key] for r in rows]; ys = [r[b][key] for r in rows]
        win = sum(1 for x, y in zip(xs, ys) if x > y); lose = sum(1 for x, y in zip(xs, ys) if x < y); tie = n - win - lose
        try: p = wilcoxon(xs, ys).pvalue
        except Exception: p = float('nan')
        print(f'  {a} vs {b} [{key}]: p={p:.3g} (thắng {win}, thua {lose}, hòa {tie})')
    for a, b in [('hybridEq', 'genetic'), ('hybridEq', 'greedy'), ('hybrid', 'genetic')]:
        w(a, b, 'f')
        w(a, b, 'o')
