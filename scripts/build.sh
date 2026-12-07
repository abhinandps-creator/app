#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

command -v unzip >/dev/null 2>&1 || {
  echo "ERROR: unzip is required to publish the packaged DocuWorko pages."
  exit 1
}

shopt -s nullglob
archives=( *.zip )
if (("${#archives[@]}" == 0)); then
  echo "ERROR: No release ZIP packages were found."
  exit 1
fi

for archive in "${archives[@]}"; do
  case "$archive" in
    guides.zip) destination="guides" ;;
    assets.zip) destination="assets" ;;
    *) destination="${archive%.zip}" ;;
  esac

  echo "Checking $archive ..."
  unzip -tq "$archive"
  mkdir -p "$destination"
  echo "Extracting $archive -> $destination/"
  unzip -oq "$archive" -d "$destination"
done

# Keep page-level canonical and Open Graph URLs aligned with the production domain.
find . -type f -name '*.html' -not -path './.git/*' -exec sed -i \
  -e 's#https://docuworko\\.com#https://docuworko.online#g' \
  -e 's#http://docuworko\\.com#https://docuworko.online#g' {} +

# Fail the deployment rather than publishing a broken set of linked pages.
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
  echo "ERROR: Required DocuWorko tool assets were not extracted."
  exit 1
fi

echo "DocuWorko build check passed: all packaged page entry points and tool assets exist."
