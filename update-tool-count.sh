#!/bin/bash
set -e

# Count actual tool files
ACTUAL_COUNT=$(ls tools/*.html | wc -l)

# Get current displayed number
CURRENT_DISPLAYED=$(grep -oP '(?<=hero-stat-num">)\d+' index.html)

echo "Files in /tools/: $ACTUAL_COUNT"
echo "Currently shown on homepage: $CURRENT_DISPLAYED"

if [ "$ACTUAL_COUNT" == "$CURRENT_DISPLAYED" ]; then
  echo "✅ Already correct. No change needed."
else
  sed -i "s|<div class=\"hero-stat-num\">$CURRENT_DISPLAYED</div>|<div class=\"hero-stat-num\">$ACTUAL_COUNT</div>|" index.html
  echo "✅ Updated homepage count: $CURRENT_DISPLAYED → $ACTUAL_COUNT"
fi
