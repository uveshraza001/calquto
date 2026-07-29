#!/usr/bin/env python3
"""
Calquto nav-overflow fix — consolidates the 3 separate Mathematics/Science/
Construction nav items (added by inject_suites_nav_footer.py) into a single
"More Tools" dropdown item, to stop the nav bar from overflowing.

Safe to re-run. Only touches files that still have the old 3-item version.

Usage:
    python3 fix_nav_overflow.py /path/to/calquto-repo
    python3 fix_nav_overflow.py /path/to/calquto-repo --dry-run
"""
import os, re, argparse

MATH_COL = [
  ("mathematics.html", "\U0001F4D0 Mathematics"),
  ("mathematics.html#percentage-basic","Percentage Calculator"),
  ("mathematics.html#quadratic","Quadratic Equation Solver"),
  ("mathematics.html#gcd-lcm","GCD &amp; LCM Calculator"),
  ("mathematics.html#circle","Circle Calculator"),
]
SCI_COL = [
  ("science.html", "\U0001F52C Science"),
  ("science.html#ohms-law","Ohm&rsquo;s Law Calculator"),
  ("science.html#ph-calculator","pH Calculator"),
  ("science.html#ideal-gas-chem","Ideal Gas Law Calculator"),
  ("science.html#molarity","Molarity Calculator"),
]
CON_COL = [
  ("construction.html", "\U0001F3D7\uFE0F Construction"),
  ("construction.html#concrete-slab","Concrete Slab Volume Calculator"),
  ("construction.html#paint-coverage","Paint Coverage Calculator"),
  ("construction.html#tile-calculator","Tile Calculator"),
  ("construction.html#roof-shingles","Roof Shingles Calculator"),
]

SKIP_FILES = {"mathematics.html", "science.html", "construction.html"}
SKIP_DIRS = {".git", "node_modules", ".github"}

def col_html(items, prefix):
    lines = []
    first = True
    for href, label in items:
        style = ' style="font-weight:700;"' if first else ''
        lines.append(f'          <a href="{prefix}{href}"{style}>{label}</a>')
        first = False
    return "\n".join(lines)

def build_combined_li(prefix):
    return f'''    <li><a href="{prefix}mathematics.html">More Tools</a>
      <div class="nav-dd">
        <div class="mega-grid">
        <div class="mega-col">
{col_html(MATH_COL, prefix)}
        </div>
        <div class="mega-col">
{col_html(SCI_COL, prefix)}
        </div>
        <div class="mega-col">
{col_html(CON_COL, prefix)}
        </div>
        </div>
        <a class="mega-viewall" href="{prefix}mathematics.html">View all Mathematics tools &rarr;</a>
        <a class="mega-viewall" href="{prefix}science.html">View all Science tools &rarr;</a>
        <a class="mega-viewall" href="{prefix}construction.html">View all Construction tools &rarr;</a>
      </div>
    </li>
'''

def process_file(path, repo_root, dry_run):
    rel = os.path.relpath(path, repo_root)
    depth = rel.count(os.sep)
    prefix = "../" * depth

    with open(path, "r", encoding="utf-8") as f:
        content = f.read()

    start_marker = f'    <li><a href="{prefix}mathematics.html">Mathematics</a>'
    end_marker = f'View all 100+ Construction tools &rarr;</a>\n      </div>\n    </li>\n'

    if start_marker not in content:
        if 'href="{}mathematics.html">More Tools</a>'.format(prefix) in content:
            return "already-fixed"
        return "no-match"

    start_idx = content.index(start_marker)
    end_search_idx = content.index(end_marker, start_idx) + len(end_marker)
    old_block = content[start_idx:end_search_idx]

    new_block = build_combined_li(prefix)
    content = content[:start_idx] + new_block + content[end_search_idx:]

    if not dry_run:
        with open(path, "w", encoding="utf-8") as f:
            f.write(content)
    return "fixed"

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("repo_root")
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    results = {"fixed": 0, "already-fixed": 0, "no-match": 0}
    for dirpath, dirnames, filenames in os.walk(args.repo_root):
        dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS]
        for fn in filenames:
            if not fn.endswith(".html") or fn in SKIP_FILES:
                continue
            full = os.path.join(dirpath, fn)
            status = process_file(full, args.repo_root, args.dry_run)
            results[status] += 1
            if status == "fixed":
                print(f"[fixed] {os.path.relpath(full, args.repo_root)}")

    print("\nSummary:")
    print(f"  Fixed:         {results['fixed']}")
    print(f"  Already fixed: {results['already-fixed']}")
    print(f"  No match:      {results['no-match']}")
    if args.dry_run:
        print("\n(dry run — no files were written)")

if __name__ == "__main__":
    main()
