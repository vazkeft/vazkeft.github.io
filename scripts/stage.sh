#!/usr/bin/env bash
# Copies the public site into _site/ for deployment. Both hosts use it:
#   GitHub Pages (vazkeft.github.io) via .github/workflows/github-pages.yml
#   Cloudflare Pages (vazkeft.com) via its Git integration, with build
#   command "bash scripts/stage.sh" and output directory "_site".
# No build happens: files are copied as-is, minus repo-internal ones.
set -euo pipefail
cd "$(dirname "$0")/.."

# The site must never claim a custom domain on GitHub Pages: vazkeft.github.io
# stays its own site, and vazkeft.com is served by Cloudflare.
if [ -e CNAME ]; then
  echo "CNAME must not exist in this repo." >&2
  exit 1
fi

# Owner rule: no em-dashes anywhere in the published site.
if grep -rIl $'\xe2\x80\x94' --include='*.html' --include='*.css' \
     --include='*.js' --include='*.xml' --include='*.txt' --include='*.svg' . ; then
  echo "Em-dash found in the files above." >&2
  exit 1
fi

rm -rf _site
mkdir -p _site
tar --exclude='./.git' --exclude='./.github' --exclude='./_site' \
    --exclude='./docs' --exclude='./scripts' --exclude='*.md' \
    --exclude='./.gitignore' --exclude='./LICENSE' \
    -cf - . | tar -xf - -C _site
echo "Staged $(find _site -type f | wc -l) files in _site/."
