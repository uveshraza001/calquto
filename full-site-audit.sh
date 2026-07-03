#!/bin/bash
echo "=================================================="
echo "  1. BROKEN INTERNAL LINKS"
echo "=================================================="
for f in *.html tools/*.html; do
  grep -oP 'href="\K[^"]+' "$f" 2>/dev/null | grep -vE '^(https?:|mailto:|tel:|#)' | while read -r link; do
    clean_link=$(echo "$link" | sed 's/[#?].*//')
    [ -z "$clean_link" ] && continue
    if [ ! -f "$clean_link" ]; then
      echo "❌ BROKEN in $f -> $link"
    fi
  done
done
echo "(if nothing printed above, all internal links resolve)"

echo ""
echo "=================================================="
echo "  2. CSS / ASSET REFERENCES"
echo "=================================================="
for f in *.html tools/*.html; do
  grep -oP '(?:href|src)="\K[^"]+\.(css|js|png|ico|jpg|jpeg|svg)(?=")' "$f" 2>/dev/null | grep -vE '^https?:' | while read -r asset; do
    clean_asset=$(echo "$asset" | sed 's/^\///')
    if [ ! -f "$asset" ] && [ ! -f "$clean_asset" ]; then
      echo "❌ MISSING ASSET in $f -> $asset"
    fi
  done
done
echo "(if nothing printed above, all local CSS/JS/image refs resolve)"

echo ""
echo "=================================================="
echo "  3. SCRIPT-TAG ESCAPE BUG CHECK (like invoice-generator)"
echo "=================================================="
FOUND_BUG=0
for f in tools/*.html; do
  if grep -qP '\$\{[a-zA-Z]+\}.*</script>' "$f" 2>/dev/null; then
    echo "⚠️  Possible bug pattern in: $f"
    FOUND_BUG=1
  fi
  if grep -q "document.write(\`" "$f" 2>/dev/null; then
    nested=$(sed -n '/document.write(`/,/`)/p' "$f" | grep -c '<script')
    if [ "$nested" -gt 0 ]; then
      echo "🔎 $f has $nested nested <script> tag(s) inside a print template — verify each is escaped as <\\/script>"
    fi
  fi
done
if [ "$FOUND_BUG" -eq 0 ]; then
  echo "✅ No obvious unescaped </script> patterns found"
fi

echo ""
echo "=================================================="
echo "  4. SITEMAP vs ACTUAL /tools/ FILES"
echo "=================================================="
for f in tools/*.html; do
  filename=$(basename "$f")
  if ! grep -q "$filename" sitemap.xml; then
    echo "❌ In /tools/ but MISSING from sitemap.xml: $filename"
  fi
done
echo "(if nothing printed above, sitemap is fully in sync)"

echo ""
echo "=================================================="
echo "  5. ORPHAN PAGES (no internal link anywhere)"
echo "=================================================="
for f in tools/*.html; do
  filename=$(basename "$f")
  if ! grep -rl --include="*.html" "tools/$filename" . 2>/dev/null | grep -v "^./tools/$filename$" > /dev/null; then
    echo "⚠️  Orphan (no internal link found): $filename"
  fi
done
echo "(if nothing printed above, all tools are linked from somewhere)"

echo ""
echo "=================================================="
echo "  DONE. Review any ❌ or ⚠️ items above."
echo "=================================================="
