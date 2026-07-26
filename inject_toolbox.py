#!/usr/bin/env python3
"""
Injects the Calquto Toolbox <link> and <script> tags into every HTML
page in the repo (root + /tools/). Safe to re-run — skips files that
already have the tag.

USAGE (run from the root of your calquto repo in Codespaces):
    python3 inject_toolbox.py
"""
import os
import re

REPO_ROOT = "."  # run from repo root
MARKER = "calquto-toolbox-injected"

CSS_TAG = '<link rel="stylesheet" href="/shared/toolbox.css">'
JS_TAGS = (
    '<script src="/shared/related-tools.js" defer></script>\n'
    '  <script src="/shared/toolbox.js" defer></script>'
)

def process_file(path):
    with open(path, "r", encoding="utf-8") as f:
        content = f.read()

    if MARKER in content:
        return False  # already injected

    if "</head>" not in content or "</body>" not in content:
        return False  # not a full HTML page, skip

    # Insert CSS right before </head>
    content = content.replace(
        "</head>",
        f"  {CSS_TAG} <!-- {MARKER} -->\n</head>",
        1,
    )

    # Insert JS right before </body>
    content = content.replace(
        "</body>",
        f"  {JS_TAGS}\n</body>",
        1,
    )

    with open(path, "w", encoding="utf-8") as f:
        f.write(content)
    return True


def main():
    updated = 0
    skipped = 0
    for dirpath, _, filenames in os.walk(REPO_ROOT):
        # skip common non-page dirs
        if any(part.startswith(".") for part in dirpath.split(os.sep)):
            continue
        for name in filenames:
            if name.endswith(".html") or name.endswith(".htm"):
                path = os.path.join(dirpath, name)
                if process_file(path):
                    updated += 1
                    print(f"  injected: {path}")
                else:
                    skipped += 1

    print(f"\nDone. Updated {updated} files, skipped {skipped} (already done or not full pages).")


if __name__ == "__main__":
    main()
