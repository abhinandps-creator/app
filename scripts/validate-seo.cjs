const fs = require("node:fs");
const path = require("node:path");

const SITE = "https://docuworko.online";
const sitemapPath = path.join(process.cwd(), "sitemap.xml");
const robotsPath = path.join(process.cwd(), "robots.txt");
const notFoundPath = path.join(process.cwd(), "404.html");
const failures = [];

function fail(message) {
  failures.push(message);
}

function read(file) {
  if (!fs.existsSync(file)) {
    fail("Missing file: " + file);
    return "";
  }
  return fs.readFileSync(file, "utf8");
}

function canonicalTags(html) {
  return [...html.matchAll(/<link\b(?=[^>]*\brel=["']canonical["'])[^>]*>/gi)].map(match => {
    const href = match[0].match(/\bhref=["']([^"']+)["']/i);
    return href ? href[1] : null;
  });
}

const xml = read(sitemapPath);
const robots = read(robotsPath);
const sitemapUrls = [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)].map(match => match[1].trim());

if (!xml.includes("<urlset") || !xml.includes("</urlset>")) fail("sitemap.xml is not a valid urlset document.");
if (sitemapUrls.length === 0) fail("sitemap.xml contains no URLs.");
if (new Set(sitemapUrls).size !== sitemapUrls.length) fail("sitemap.xml contains duplicate URLs.");
if (!robots.includes("Sitemap: " + SITE + "/sitemap.xml")) fail("robots.txt does not point to the canonical sitemap.");

for (const value of sitemapUrls) {
  let url;
  try {
    url = new URL(value);
  } catch {
    fail("Invalid sitemap URL: " + value);
    continue;
  }
  if (url.origin !== SITE) fail("Non-canonical sitemap origin: " + value);
  if (url.search || url.hash) fail("Sitemap URL contains query or fragment: " + value);
  if (url.pathname === "/privacy/" || url.pathname === "/edit-pdf-online/") {
    fail("Duplicate or redirect-only route must not be in sitemap: " + value);
  }

  const relative = url.pathname === "/" ? "index.html" : path.join(url.pathname.replace(/^\/|\/$/g, ""), "index.html");
  const html = read(relative);
  if (!html) continue;

  const tags = canonicalTags(html);
  if (tags.length !== 1) {
    fail(relative + " must contain exactly one canonical link (found " + tags.length + ").");
    continue;
  }
  if (tags[0] !== value) fail(relative + " canonical mismatch: " + tags[0] + " (expected " + value + ").");
  if (/<meta\b(?=[^>]*\bname=["']robots["'])[^>]*\bcontent=["'][^"']*noindex/i.test(html)) {
    fail("Noindex page must not be in sitemap: " + value);
  }
}

const notFound = read(notFoundPath);
if (!/<meta\b(?=[^>]*\bname=["']robots["'])[^>]*\bcontent=["'][^"']*noindex/i.test(notFound)) {
  fail("404.html must include a noindex robots directive.");
}
if (canonicalTags(notFound).length !== 0) fail("404.html must not declare a canonical URL.");

const htmlFiles = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "node_modules" || entry.name === "zeroupload") continue;
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(file);
    else if (entry.isFile() && file.endsWith(".html")) htmlFiles.push(file);
  }
}
walk(process.cwd());
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, "utf8");
  if (/https?:\/\/docuworko\.com/i.test(html)) fail(path.relative(process.cwd(), file) + " still references retired docuworko.com domain.");
}

const inventory = read(path.join(process.cwd(), "site-pages.txt"))
  .split(/\r?\n/).map(line => line.trim()).filter(line => /^https?:\/\//i.test(line));
if (inventory.length !== sitemapUrls.length || inventory.some((url, index) => url !== sitemapUrls[index])) {
  fail("site-pages.txt must match sitemap.xml URL inventory and order exactly.");
}

if (failures.length) {
  for (const message of failures) process.stderr.write("SEO validation: " + message + "\n");
  process.exit(1);
}
process.stdout.write("SEO validation passed: " + sitemapUrls.length + " canonical sitemap URLs, robots directive, 404 noindex, and URL inventory.\n");
