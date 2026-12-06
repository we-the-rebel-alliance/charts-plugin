#!/usr/bin/env bash
# The built site carries the faces it sets text in, with their licences and attributions, and asks no font host.
# Usage: scripts/check-fonts.sh [site-directory] (default: site)
set -euo pipefail

site="${1:-site}"

for file in OpenMono-Regular.woff2 OpenMono-Italic.woff2 OpenMono-SemiBold.woff2 OpenMono-Bold.woff2; do
  test -f "$site/fonts/openmono/$file"
done
for file in InterVariable.woff2 InterVariable-Italic.woff2; do
  test -f "$site/fonts/inter/$file"
done
test -f "$site/fonts/openmono/OFL.txt"
test -f "$site/fonts/inter/OFL.txt"
test -f "$site/fonts/openmono/ATTRIBUTION/index.html"
test -f "$site/fonts/inter/ATTRIBUTION/index.html"
grep -q -- '--md-code-font: "OpenMono"' "$site/stylesheets/extra.css"
grep -q -- '--md-text-font: "Inter"' "$site/stylesheets/extra.css"
if grep -rIlE 'fonts\.googleapis\.com|fonts\.gstatic\.com' "$site"; then
  echo "the built site asks a font host" >&2
  exit 1
fi
echo "fonts: the site carries OpenMono and Inter, and asks no font host"
