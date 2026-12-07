# DocuWorko

A static browser-based PDF tools website. PDF work is performed in the visitor's browser.

## Publish with Cloudflare Pages

### Direct Upload
1. Download the DocuWorko Cloudflare Direct Upload ZIP from the project handoff.
2. In Cloudflare, open **Workers & Pages** → **Create application** → **Pages** → **Upload static files**.
3. Name the project `docuworko`.
4. Upload the ZIP (or extract it and upload the files/folders).
5. Click **Deploy**.

### Git integration
For automatic deployments from this repository, first place the extracted website files at the repository root, keeping `index.html` at the root. Then connect this repository to a new Cloudflare Pages project, select `main` as the production branch, use no build command, and set the output directory to the repository root (commonly `/` or `.` as offered by the dashboard).

## Project notes
- This is a static site; it does not require a Node.js server.
- The direct-upload archive is prepared separately from this repository.
- Deployment is not complete until Cloudflare confirms a successful deployment.
