# DocuWorko search visibility operations

## What this repository can control

This repository can publish crawlable HTML, canonical URLs, robots directives, sitemap inventories, structured data, descriptive internal links, answer-oriented copy, and an updated service-worker cache key. It cannot force third-party crawlers to visit, make a search engine index a page, cause a chatbot to cite it, or guarantee any traffic level.

## Search and answer-engine foundations

- Keep every sitemap URL on the canonical `https://docuworko.online` host, with a final 200 response and one matching canonical tag.
- Include only indexable, useful pages. Exclude the retired `/privacy/` duplicate and redirect-only `/edit-pdf-online/` endpoint.
- Keep sitemap.xml and site-pages.txt synchronized. Run `node scripts/validate-seo.cjs` and `node scripts/check-links.cjs`.
- Keep robots.txt explicit about retrieval bots. GPTBot is a training crawler and remains disallowed unless the publisher intentionally changes that choice. Do not conflate training permissions with search visibility.
- Keep llms.txt and llms-full.txt factual, with direct page URLs and caveats. They are supplementary discovery aids, not an indexing or ranking switch.
- Tool pages should explain the task, supported input/output, steps, privacy model and limitations in visible server-rendered HTML. Avoid auto-generated doorway pages and repetitive keyword stuffing.
- Structured data must describe content visible to users and use valid Schema.org types. Do not promise rich results or rankings from markup alone.
- Maintain meaningful internal links from each guide to the corresponding tool, and from tool pages back to useful guides.
- Do not use fake testimonials, fabricated author credentials, false location claims, invented usage statistics, or keyword-stuffed hidden text.

## Publishing and cache hygiene

- Update the service worker cache name when changing caching behavior or the shell.
- Keep content pages network-first so corrections appear promptly; keep hashed/versioned assets cacheable when possible.
- After deployment, check homepage, representative tool pages, guides, robots.txt, sitemap.xml, llms.txt, llms-full.txt and 404 behavior.
- Use Cloudflare's deployment controls to purge only when needed. A broad purge is not a substitute for fixing cache headers or cache versioning.

## URL submission

After confirming the new release is live:
1. In Google Search Console, inspect the sitemap property for `https://docuworko.online/` and submit `https://docuworko.online/sitemap.xml`.
2. Use URL Inspection for priority canonical landing pages; request indexing only for important changed pages, not every URL repeatedly.
3. In Bing Webmaster Tools, import the verified Search Console property where available, then submit the sitemap.
4. Use IndexNow only after generating and verifying the ownership key file and choosing a compatible key-hosting URL. Never submit fake URLs or unverified keys.
5. Review indexing and performance reports after crawlers process the updated sitemap.

## Performance

- Use long-lived immutable caching only for fingerprinted assets. HTML and sitemap content should revalidate so changes are visible.
- Keep third-party processing libraries deferred or loaded only when a tool needs them.
- Measure Core Web Vitals on real pages and representative mobile devices before making trade-offs.
- Never cache user document contents in the service worker.
