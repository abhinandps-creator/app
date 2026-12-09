#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

command -v unzip >/dev/null 2>&1 || {
  echo "ERROR: unzip is required to publish the packaged DocuWorko pages."
  exit 1
}

# Use an explicit Workers Static Assets configuration, not dashboard autodetection.
if [[ ! -s "wrangler.toml" ]] || ! grep -Eq '^directory = "\."$' wrangler.toml; then
  echo 'ERROR: wrangler.toml must configure [assets] directory = ".".'
  exit 1
fi

if [[ -e "_redirects" ]]; then
  echo "ERROR: Remove _redirects; configure cross-domain redirects in Cloudflare Redirect Rules."
  exit 1
fi

shopt -s nullglob
archives=( *.zip )
if (( ${#archives[@]} == 0 )); then
  echo "ERROR: No release ZIP packages were found."
  exit 1
fi

required_archives=(
  about.zip contact.zip privacy.zip terms.zip guides.zip assets.zip
  edit-pdf-online.zip redact-pdf.zip sign-pdf.zip fill-pdf-form.zip merge-pdf.zip
  split-pdf.zip delete-pdf-pages.zip compress-pdf.zip pdf-to-jpg.zip jpg-to-pdf.zip
  protect-pdf.zip unlock-pdf.zip ocr-pdf.zip pdf-organizer.zip word-to-pdf.zip
  pdf-to-word.zip pdf-to-excel.zip pdf-to-powerpoint.zip compare-pdfs.zip pdf-chat.zip
)

for archive in "${required_archives[@]}"; do
  if [[ ! -s "$archive" ]]; then
    echo "ERROR: Missing required release archive: $archive"
    exit 1
  fi
  echo "Checking $archive ..."
  unzip -tq "$archive"
done

# Extract each release archive to the matching public URL directory.
for archive in "${archives[@]}"; do
  case "$archive" in
    guides.zip) destination="guides" ;;
    assets.zip) destination="assets" ;;
    *) destination="${archive%.zip}" ;;
  esac

  echo "Extracting $archive -> $destination/"
  rm -rf "$destination"
  mkdir -p "$destination"
  unzip -oq "$archive" -d "$destination"
done

# Publish tool routes as direct entries to their working in-browser panels.
cp "edit-pdf-online-redirect.html" "edit-pdf-online/index.html"

# These SEO landing pages are extracted from ZIPs; keep their primary action
# pointed at the exact workspace panel after every extraction/build.
sed -i 's|href="/">Open DocuWorko</a>|href="/?tool=redact#redact">Open DocuWorko</a>|g' redact-pdf/index.html
sed -i 's|href="/">Open DocuWorko</a>|href="/?tool=edit#fill">Open DocuWorko</a>|g' sign-pdf/index.html fill-pdf-form/index.html
sed -i 's|href="/">Open DocuWorko</a>|href="/?tool=merge#merge">Open DocuWorko</a>|g' merge-pdf/index.html
sed -i 's|href="/?tool=more#more">Open this tool</a>|href="/?tool=more#split">Open this tool</a>|g' split-pdf/index.html
sed -i 's|href="/?tool=more#more">Open this tool</a>|href="/?tool=more#delete">Open this tool</a>|g' delete-pdf-pages/index.html
sed -i 's|href="/?tool=more#more">Open this tool</a>|href="/?tool=more#compress">Open this tool</a>|g' compress-pdf/index.html
sed -i 's|href="/?tool=more#more">Open this tool</a>|href="/?tool=more#pdf-to-jpg">Open this tool</a>|g' pdf-to-jpg/index.html
sed -i 's|href="/?tool=more#more">Open this tool</a>|href="/?tool=more#jpg-to-pdf">Open this tool</a>|g' jpg-to-pdf/index.html
sed -i 's|href="/?tool=more#more">Open this tool</a>|href="/?tool=more#secure">Open this tool</a>|g' protect-pdf/index.html
sed -i 's|href="/?tool=more#more">Open this tool</a>|href="/?tool=more\&mode=unlock#secure">Open this tool</a>|g' unlock-pdf/index.html
sed -i 's|href="/?tool=more#more">Open this tool</a>|href="/?tool=more#ocr">Open this tool</a>|g' ocr-pdf/index.html

# Advertising scripts are intentionally not injected during builds.



# Hard-remove legacy Adsterra injections from every published HTML page after
# archive extraction, so stale ZIP packages cannot reintroduce ad scripts.
node <<'NODE'
const fs = require('fs');
const path = require('path');
const skip = new Set(['.git', 'node_modules']);
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (skip.has(entry.name)) continue;
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(file);
    else if (entry.isFile() && file.endsWith('.html')) {
      let html = fs.readFileSync(file, 'utf8');
      html = html
        .replace(/<script\\b(?=[^>]*(?:bauval\\.org|adsterra|1782a0478c8ece5943aea34e60b96092|410541886c8bec23ba5195c8d1d5c99c|84cc6ab4e5a44ddd105fad0e05bba8ff))[^>]*>[\\s\\S]*?<\\/script>/gi, '')
        .replace(/<!--\\s*Adsterra Social Bar\\s*-->/gi, '')
        .replace(/<div\\b[^>]*id=["']container-84cc6ab4e5a44ddd105fad0e05bba8ff["'][^>]*>[\\s\\S]*?<\\/div>/gi, '');
      fs.writeFileSync(file, html);
    }
  }
}
walk('.');
NODE

if grep -R -n -E 'bauval[.]org|adsterra|1782a0478c8ece5943aea34e60b96092|410541886c8bec23ba5195c8d1d5c99c|84cc6ab4e5a44ddd105fad0e05bba8ff' --include='*.html' --include='*.js' --include='*.css' .; then
  echo "ERROR: An Adsterra script or identifier remains in published site assets."
  exit 1
fi

# Keep page-level canonical and Open Graph URLs aligned with production.
find . -type f -name '*.html' -not -path './.git/*' -exec sed -i \
  -e 's#https://docuworko[.]com#https://docuworko.online#g' \
  -e 's#http://docuworko[.]com#https://docuworko.online#g' {} +

required_pages=(
  about contact privacy terms guides
  edit-pdf-online redact-pdf sign-pdf fill-pdf-form merge-pdf
  split-pdf delete-pdf-pages compress-pdf pdf-to-jpg jpg-to-pdf
  protect-pdf unlock-pdf ocr-pdf pdf-organizer word-to-pdf
  pdf-to-word pdf-to-excel pdf-to-powerpoint compare-pdfs pdf-chat
)

for page in "${required_pages[@]}"; do
  if [[ ! -s "$page/index.html" ]]; then
    echo "ERROR: Missing or empty page entry point: $page/index.html"
    exit 1
  fi
done

if [[ ! -s "assets/docuworko-tools.js" || ! -s "assets/docuworko-tools.css" ]]; then
  echo "ERROR: Required shared tool assets were not extracted."
  exit 1
fi

required_root_files=(edit-pdf-online-redirect.html index.html 404.html favicon.svg og-image.png robots.txt sitemap.xml llms.txt site.webmanifest sw.js _headers .assetsignore)
for file in "${required_root_files[@]}"; do
  if [[ ! -s "$file" ]]; then
    echo "ERROR: Missing required root website file: $file"
    exit 1
  fi
done

node scripts/check-links.cjs
if grep -R -n -E 'https?://docuworko[.]com' --include='*.html' --exclude-dir=.git .; then
  echo "ERROR: A page still contains the retired .com canonical/social domain."
  exit 1
fi

echo "DocuWorko build check passed: all archives, page entry points, shared assets and Wrangler configuration are valid."
