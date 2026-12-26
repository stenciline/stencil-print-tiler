#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

echo "1/4 Running unit tests & leak check..."
npm test
if grep -riE "(yong|1996|yzl)" src test package.json README.md LICENSE .github; then
  echo "ERROR: Personal identifier detected!" >&2
  exit 1
fi

echo "2/4 Initializing isolated Git commit as Stenciline <support@stenciline.com>..."
rm -rf .git
git init -b main
git config user.name "Stenciline"
git config user.email "support@stenciline.com"
git add -A
GIT_AUTHOR_NAME="Stenciline" GIT_AUTHOR_EMAIL="support@stenciline.com" \
GIT_COMMITTER_NAME="Stenciline" GIT_COMMITTER_EMAIL="support@stenciline.com" \
  git commit -m "Release stencil-print-tiler v1.0.0"
git tag v1.0.0

echo "3/4 Creating & pushing public GitHub repo stenciline/stencil-print-tiler..."
GH_BIN="${GH_BIN:-/opt/homebrew/bin/gh}"
if ! "$GH_BIN" repo view stenciline/stencil-print-tiler >/dev/null 2>&1; then
  "$GH_BIN" repo create stenciline/stencil-print-tiler \
    --public \
    --description "Zero-dependency true-size print tiling, 300 DPI scaling, thermal line-width check, and 50 mm calibration ruler SVG generator for tattoo stencils." \
    --homepage "https://stenciline.com/print"
fi

git remote add origin git@github.com:stenciline/stencil-print-tiler.git
git push -u origin main --force
git push origin v1.0.0 --force

"$GH_BIN" repo edit stenciline/stencil-print-tiler \
  --homepage "https://stenciline.com/print" \
  --add-topic tattoo-stencil,stencil,print-tiling,poster-tiling,true-size,300dpi,thermal-printer,calibration-ruler,svg,zero-dependencies

echo "4/4 Publishing stencil-print-tiler@1.0.0 to npm (press ENTER to approve 2FA in browser)..."
npm publish --access public

echo "DONE! Live at https://github.com/stenciline/stencil-print-tiler and https://www.npmjs.com/package/stencil-print-tiler"
