#!/usr/bin/env python3
"""Sample planner for multi-geography survey research.

Usage examples:
  # Margin of error for a given sample size
  python sample_planner.py moe 100

  # Sample size needed for a target margin of error (e.g. 10 points)
  python sample_planner.py size 0.10

  # Sample per group needed to detect a gap between two geographies (e.g. 10 points)
  python sample_planner.py gap 0.10

  # Plan cells: name=n pairs, optional cost per respondent
  python sample_planner.py plan India=100 Germany=100 "Rest of EMEA"=100 --cost 60

All figures use 95% confidence and a 50% proportion (worst case).
"""
import argparse
import math

Z = 1.96  # 95% confidence


def moe(n: int, p: float = 0.5) -> float:
    return Z * math.sqrt(p * (1 - p) / n)


def size_for_moe(target: float, p: float = 0.5) -> int:
    return math.ceil((Z ** 2) * p * (1 - p) / target ** 2)


def size_for_gap(gap: float, p: float = 0.5) -> int:
    # per-group n so that the margin of error on the difference equals the gap
    return math.ceil(2 * (Z ** 2) * p * (1 - p) / gap ** 2)


def gap_moe(n1: int, n2: int, p: float = 0.5) -> float:
    return Z * math.sqrt(p * (1 - p) / n1 + p * (1 - p) / n2)


def guidance(n: int) -> str:
    if n < 30:
        return "quotes/themes only; pool or don't report %"
    if n < 100:
        return "report % with base shown; avoid fine comparisons"
    return "quote freely"


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = parser.add_subparsers(dest="cmd", required=True)

    a = sub.add_parser("moe", help="margin of error for n")
    a.add_argument("n", type=int)

    b = sub.add_parser("size", help="n for a target margin of error (e.g. 0.1)")
    b.add_argument("target", type=float)

    c = sub.add_parser("gap", help="n per group to detect a gap between two groups (e.g. 0.1)")
    c.add_argument("gap", type=float)

    d = sub.add_parser("plan", help="cell plan: name=n ...")
    d.add_argument("cells", nargs="+")
    d.add_argument("--cost", type=float, default=None, help="cost per respondent")

    args = parser.parse_args()

    if args.cmd == "moe":
        print(f"n={args.n}: margin of error ±{moe(args.n) * 100:.1f} points ({guidance(args.n)})")
    elif args.cmd == "size":
        n = size_for_moe(args.target)
        print(f"±{args.target * 100:.0f} points needs n={n} per quoted cut")
    elif args.cmd == "gap":
        n = size_for_gap(args.gap)
        print(f"To call a {args.gap * 100:.0f}-point gap between two geographies, use about n={n} in EACH")
    elif args.cmd == "plan":
        rows = []
        for cell in args.cells:
            name, _, val = cell.rpartition("=")
            rows.append((name, int(val)))
        width = max(len(r[0]) for r in rows + [("Cell", 0), ("TOTAL", 0)])
        print(f"{'Cell':<{width}}  {'n':>6}  {'MoE':>7}  Guidance")
        total = 0
        for name, n in rows:
            total += n
            print(f"{name:<{width}}  {n:>6}  ±{moe(n) * 100:>5.1f}  {guidance(n)}")
        print(f"{'TOTAL':<{width}}  {total:>6}  ±{moe(total) * 100:>5.1f}  (pooled, before weighting)")
        if len(rows) >= 2:
            n1, n2 = rows[0][1], rows[1][1]
            print(f"\nGap between '{rows[0][0]}' and '{rows[1][0]}' must exceed about "
                  f"{gap_moe(n1, n2) * 100:.0f} points to be meaningful.")
        if args.cost:
            print(f"Estimated fielding cost: {total * args.cost:,.0f} (at {args.cost:,.2f} per respondent)")


if __name__ == "__main__":
    main()
