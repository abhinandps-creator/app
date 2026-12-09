import fs from "node:fs";
import path from "node:path";

const SITE = "https://docuworko.online";
const DEFAULT_IMAGE = `${SITE}/og-image.png`;

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function absoluteUrl(value) {
  const url = new URL(value, SITE);
  if (url.origin !== SITE) throw new Error("SEO URLs must use the canonical DocuWorko origin.");
  return url.href;
}

export function createSeoHead({
  title,
  description,
  path: route,
  image = DEFAULT_IMAGE,
  faqs = [],
  featureList = [],
  howTo = [],
  breadcrumbs = [],
  dateModified = "2026-12-09"
}) {
  if (!title || title.length > 60) throw new Error("SEO title is required and must be at most 60 characters.");
  if (!description || description.length > 155) throw new Error("SEO description is required and must be at most 155 characters.");
  if (!route?.startsWith("/")) throw new Error("SEO path must begin with /.");
  const canonical = absoluteUrl(route);
  const imageUrl = absoluteUrl(image);
  const software = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "DocuWorko",
    applicationCategory: "BusinessApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript and a modern browser",
    url: canonical,
    description,
    featureList,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" }
  };
  const faq = faqs.length ? {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(({ question, answer }) => ({
      "@type": "Question",
      name: question,
      acceptedAnswer: { "@type": "Answer", text: answer }
    }))
  } : null;
  const json = value => JSON.stringify(value).replace(/</g, "\\u003c");
  const howToSchema = howTo.length ? {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: title,
    description,
    step: howTo.map((step, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: step.name,
      text: step.text
    }))
  } : null;
  const breadcrumbSchema = breadcrumbs.length ? {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: breadcrumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path)
    }))
  } : {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: title, item: canonical }
    ]
  };
  return [
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}">`,
    `<link rel="canonical" href="${escapeHtml(canonical)}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="DocuWorko">`,
    `<meta property="og:title" content="${escapeHtml(title)}">`,
    `<meta property="og:description" content="${escapeHtml(description)}">`,
    `<meta property="og:url" content="${escapeHtml(canonical)}">`,
    `<meta property="og:image" content="${escapeHtml(imageUrl)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${escapeHtml(title)}">`,
    `<meta name="twitter:description" content="${escapeHtml(description)}">`,
    `<meta name="twitter:image" content="${escapeHtml(imageUrl)}">`,
    `<script type="application/ld+json">${json(software)}</script>`,
    faq ? `<script type="application/ld+json">${json(faq)}</script>` : "",
    howToSchema ? `<script type="application/ld+json">${json(howToSchema)}</script>` : "",
    `<script type="application/ld+json">${json(breadcrumbSchema)}</script>`
  ].filter(Boolean).join("\n");
}

export function applySeoHead(html, config) {
  if (!html.includes("</head>")) throw new Error("Cannot add SEO metadata: missing </head>.");
  const marker = "<!-- DOCUWORKO-SEO-METADATA -->";
  const head = createSeoHead(config);
  const clean = html
    .replace(/<!-- DOCUWORKO-SEO-METADATA -->[\s\S]*?<!-- \/DOCUWORKO-SEO-METADATA -->/g, "")
    .replace(/<title\b[^>]*>[\s\S]*?<\/title>/gi, "")
    .replace(/<meta\s+name=["']description["'][^>]*>/gi, "")
    .replace(/<link\s+rel=["']canonical["'][^>]*>/gi, "")
    .replace(/<meta\s+(?:property|name)=["'](?:og:[^"']+|twitter:[^"']+)["'][^>]*>/gi, "");
  const block = `${marker}\n${head}\n<!-- /DOCUWORKO-SEO-METADATA -->\n`;
  return clean.replace(/<\/head>/i, `${block}</head>`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname)) {
  const [file, configFile] = process.argv.slice(2);
  if (!file || !configFile) {
    process.stderr.write("Usage: node scripts/seo-metadata.mjs <html-file> <seo-config.json>\n");
    process.exit(2);
  }
  const html = fs.readFileSync(file, "utf8");
  const config = JSON.parse(fs.readFileSync(configFile, "utf8"));
  fs.writeFileSync(file, applySeoHead(html, config));
}
