# DocuWorko — static PDF toolkit

DocuWorko is a static browser-based PDF toolkit prepared for Cloudflare Pages. PDF operations run in the visitor's browser; the site does not require a PDF-processing backend, API token, database, or build dependencies.

## Deploy to Cloudflare Pages from GitHub

This repository is a plain static HTML site. In Cloudflare Pages, choose **Connect to Git** (not Direct Upload), connect the GitHub repository, and use:

| Setting | Value |
|---|---|
| Project name | `docuworko` |
| Production branch | `main` |
| Framework preset | `None` |
| Build command | `bash scripts/build.sh` |
| Build output directory | `.` |
| Root directory | `/` (repository root) |

The root directory must contain `index.html`, the release ZIP packages, `scripts/build.sh`, `_headers`, `_redirects`, `robots.txt`, and `sitemap.xml`. The build script validates and extracts all packaged pages and assets before deployment. See [CLOUDFLARE-DEPLOY.txt](CLOUDFLARE-DEPLOY.txt) for the full walkthrough. Cloudflare documents that a Pages Direct Upload project cannot later be switched to Git integration; create the project with Git integration from the start.

## Push this project to a new GitHub repository

Extract the release ZIP, open a terminal in the extracted folder, and run:

```bash
git init
git branch -M main
git add .
git commit -m "Initial DocuWorko release"
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/docuworko.git
git push -u origin main
```

Create the GitHub repository first and leave it empty (do not initialize it with a README or license).

## Included pages and features

The package includes the PDF workspace, split/merge/delete/compress, image conversion, redaction, fill & sign, password protection/unlock, OCR, PDF organizer, Word/Excel/PowerPoint conversion, visual PDF comparison, local keyword passage retrieval, guide pages, About, Contact, Privacy and Terms pages.

Some conversion features are approximate. PDF-to-Word extracts selectable text and may not retain layout; PDF-to-Excel infers rows and columns and needs review; PDF-to-PowerPoint uses page images; local PDF chat finds relevant text passages and is not generative AI. Compression may rasterize pages; redaction output is rasterized. Inspect each generated document before relying on it.

## Before public launch

- Test all tools with real sample files on desktop and mobile browsers.
- Verify `docuworko.com` is connected and canonical before submitting its sitemap.
- Monitor the support/privacy address shown on the Contact and Privacy pages.
- Review the site's privacy and advertising disclosures for your actual use and location.
- No search position, traffic level, or AdSense approval is guaranteed.

## Privacy note

Selected documents are processed in the visitor's browser and are not sent to a DocuWorko document-processing server. Some libraries and OCR language data load from public CDNs, whose providers receive ordinary network metadata. Offline operation is not guaranteed.
