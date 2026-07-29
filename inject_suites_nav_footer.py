#!/usr/bin/env python3
"""
Calquto Phase 2 injector — adds Mathematics / Science / Construction
to the mega-menu nav and a new footer column, across every HTML page
in the repo. Safe to re-run (skips files already patched).

Usage:
    python3 inject_suites_nav_footer.py /path/to/calquto-repo
    python3 inject_suites_nav_footer.py /path/to/calquto-repo --dry-run
"""
import sys, os, argparse

MATH_TOOLS = [
  ("percentage-basic","Percentage Calculator"),
  ("fraction-ops","Fraction Operations Calculator"),
  ("gcd-lcm","GCD &amp; LCM Calculator"),
  ("quadratic","Quadratic Equation Solver"),
  ("slope","Slope &amp; Line Equation Calculator"),
  ("circle","Circle Calculator"),
  ("right-triangle","Right Triangle Solver"),
  ("deg-rad","Degrees &harr; Radians Converter"),
  ("descriptive-stats","Descriptive Statistics Calculator"),
  ("permutations-combinations","Permutations &amp; Combinations Calculator"),
]
SCIENCE_TOOLS = [
  ("ohms-law","Ohm&rsquo;s Law Calculator"),
  ("ph-calculator","pH Calculator"),
  ("ideal-gas-chem","Ideal Gas Law Calculator"),
  ("molarity","Molarity Calculator"),
  ("speed-distance-time","Speed, Distance &amp; Time Calculator"),
  ("kinetic-energy","Kinetic Energy Calculator"),
  ("half-life-decay","Radioactive Half-Life Calculator"),
  ("molar-mass","Molar Mass Calculator"),
  ("density","Density Calculator"),
  ("dew-point","Dew Point Calculator"),
]
CONSTRUCTION_TOOLS = [
  ("concrete-slab","Concrete Slab Volume Calculator"),
  ("paint-coverage","Paint Coverage Calculator"),
  ("tile-calculator","Tile Calculator"),
  ("roof-shingles","Roof Shingles Calculator"),
  ("board-feet","Board Feet Calculator"),
  ("gravel-calculator","Gravel &amp; Aggregate Calculator"),
  ("drywall-sheets","Drywall Sheets Calculator"),
  ("hardwood-flooring","Hardwood/Laminate Flooring Calculator"),
  ("fence-calculator","Fence Calculator"),
  ("sqft-cost","Cost Per Square Foot Calculator"),
]

NAV_MARKER = '<li class="nav-all">'
FOOTER_MARKER_H4 = '<h4>Company</h4>'
IDEMPOTENCY_MARK = 'href="{}mathematics.html">Mathematics</a>'
FOOTER_IDEMPOTENCY_MARK = 'Mathematics, Science &amp; Construction'

SKIP_FILES = {"mathematics.html", "science.html", "construction.html"}
SKIP_DIRS = {".git", "node_modules", ".github"}

def nav_li(label, page, tools, prefix):
    half = (len(tools)+1)//2
    col1, col2 = tools[:half], tools[half:]
    def col(items):
        return "\n".join(f'          <a href="{prefix}{page}#{tid}">{title}</a>' for tid,title in items)
    return f'''    <li><a href="{prefix}{page}">{label}</a>
      <div class="nav-dd">
        <div class="mega-grid">
        <div class="mega-col">
{col(col1)}
        </div>
        <div class="mega-col">
{col(col2)}
        </div>
        </div>
        <a class="mega-viewall" href="{prefix}{page}">View all 100+ {label} tools &rarr;</a>
      </div>
    </li>
'''

def build_nav_block(prefix):
    return (
        nav_li("Mathematics", "mathematics.html", MATH_TOOLS, prefix) +
        nav_li("Science", "science.html", SCIENCE_TOOLS, prefix) +
        nav_li("Construction", "construction.html", CONSTRUCTION_TOOLS, prefix)
    )

def build_footer_block(prefix):
    def links(page, tools, n=4):
        return "\n".join(f'      <a href="{prefix}{page}#{tid}">{title}</a>' for tid,title in tools[:n])
    return f'''    <div class="footer-col">
      <h4>Mathematics, Science &amp; Construction</h4>
{links("mathematics.html", MATH_TOOLS)}
{links("science.html", SCIENCE_TOOLS)}
{links("construction.html", CONSTRUCTION_TOOLS)}
      <a href="{prefix}mathematics.html">All Mathematics Tools &rarr;</a>
      <a href="{prefix}science.html">All Science Tools &rarr;</a>
      <a href="{prefix}construction.html">All Construction Tools &rarr;</a>
    </div>
'''

def process_file(path, repo_root, dry_run):
    rel = os.path.relpath(path, repo_root)
    depth = rel.count(os.sep)  # 0 = root file, 1 = one subfolder deep, etc.
    prefix = "../" * depth

    with open(path, "r", encoding="utf-8") as f:
        content = f.read()

    if NAV_MARKER not in content:
        return "no-nav"  # not a mega-menu page (e.g. index.html may differ, or a non-standard page)

    changed = False

    if IDEMPOTENCY_MARK.format(prefix) not in content:
        nav_block = build_nav_block(prefix)
        content = content.replace(NAV_MARKER, nav_block + "    " + NAV_MARKER, 1)
        changed = True

    if FOOTER_MARKER_H4 in content and FOOTER_IDEMPOTENCY_MARK not in content:
        footer_block = build_footer_block(prefix)
        # insert the new footer column right before the "Company" column's wrapping div
        idx = content.rfind('<div class="footer-col">', 0, content.index(FOOTER_MARKER_H4))
        if idx != -1:
            content = content[:idx] + footer_block + content[idx:]
            changed = True

    if changed and not dry_run:
        with open(path, "w", encoding="utf-8") as f:
            f.write(content)

    return "patched" if changed else "already-done"

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("repo_root")
    ap.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    results = {"patched": 0, "already-done": 0, "no-nav": 0}
    for dirpath, dirnames, filenames in os.walk(args.repo_root):
        dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS]
        for fn in filenames:
            if not fn.endswith(".html"):
                continue
            if fn in SKIP_FILES:
                continue
            full = os.path.join(dirpath, fn)
            status = process_file(full, args.repo_root, args.dry_run)
            results[status] += 1
            if status == "patched":
                print(f"[patched] {os.path.relpath(full, args.repo_root)}")

    print("\nSummary:")
    print(f"  Patched:      {results['patched']}")
    print(f"  Already done: {results['already-done']}")
    print(f"  Skipped (no mega-menu nav found): {results['no-nav']}")
    if args.dry_run:
        print("\n(dry run — no files were written)")

if __name__ == "__main__":
    main()
