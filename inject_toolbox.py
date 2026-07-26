#!/usr/bin/env python3
"""
Injects the Calquto Toolbox <link> and <script> tags into every HTML
page in the repo (root + /tools/). Safe to re-run — skips files that
already have the tag.

USAGE (run from the root of your calquto repo in Codespaces):
    python3 inject_toolbox.py
"""
import os

REPO_ROOT = "."
MARKER = "calquto-toolbox-injected"
SKIP_DIRS = {".git", ".github", "node_modules", ".vscode"}

CSS_TAG = '<link rel="stylesheet" href="/shared/toolbox.css">'
JS_TAGS = (
    '<script src="/shared/related-tools.js" defer></script>\n'
    '  <script src="/shared/toolbox.js" defer></script>'
)

def process_file(path):
    with open(path, "r", encoding="utf-8") as f:
        content = f.read()

    if MARKER in content:
        return False

    if "</head>" not in content or "</body>" not in content:
        return False

    content = content.replace(
        "</head>",
        f"  {CSS_TAG} <!-- {MARKER} -->\n</head>",
        1,
    )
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
    for dirpath, dirnames, filenames in os.walk(REPO_ROOT):
        # prune hidden/system directories from traversal
        dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS and not d.startswith(".")]
        for name in filenames:
            if name.endswith(".html") or name.endswith(".htm"):
                path = os.path.join(dirpath, name)
                if process_file(path):
                    updated += 1
                    print(f"  injected: {path}")
                else:
                    skipped += 1

    print(f"\nDone. Updated {updated} files, skipped {skipped}.")


if __name__ == "__main__":
    main()
