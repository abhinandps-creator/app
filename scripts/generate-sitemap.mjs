import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const ORIGIN = "https://docuworko.online";
const SKIP_DIRS = new Set([".git", "node_modules", "zeroupload"]);
const SKIP_FILES = new Set(["404.html", "edit-pdf-online-redirect.html"]);
const routes = new Map();

function escapeXml(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&apos;");
}

function routeFromFile(file) {
  const relative = path.relative(ROOT, file).split(path.sep).join("/");
  if (relative === "index.html") return "/";
  if (relative.endsWith("/index.html")) return "/" + relative.slice(0, -"index.html".length);
  return "/" + relative;
}

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) walk(path.join(dir, entry.name));
      continue;
    }
    if (!entry.isFile() || !entry.name.endsWith(".html") || SKIP_FILES.has(entry.name)) continue;
    const file = path.join(dir, entry.name);
    const html = fs.readFileSync(file, "utf8");
    if (/name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(html)) continue;
    if (/http-equiv=["']refresh["']/i.test(html) && /edit-pdf-online/i.test(file)) continue;
    if (/workspace\/index\.html$/.test(file)) continue;

    const canonicalMatch = html.match(/<link\b[^>]*rel=["']canonical["'][^>]*href=["']([^"']+)["'][^>]*>/i)
      || html.match(/<link\b[^>]*href=["']([^"']+)["'][^>]*rel=["']canonical["'][^>]*>/i);
    const candidate = canonicalMatch ? canonicalMatch[1] : routeFromFile(file);
    const url = new URL(candidate, ORIGIN);
    if (url.origin !== ORIGIN || url.search || url.hash) continue;
    const loc = url.href.replace(/index\.html$/i, "");
    routes.set(loc, loc);
  }
}

walk(ROOT);
const urls = [...routes.keys()].sort();
if (!urls.includes(ORIGIN + "/")) throw new Error("Sitemap generation failed: homepage canonical route is missing.");
// The canonical URL may omit the trailing slash even though links use /guides/.
if (!urls.some(url => ["/guides", "/guides/"].includes(new URL(url).pathname))) throw new Error("Sitemap generation failed: /guides/ canonical route is missing.");
const lastmod = new Date().toISOString().slice(0, 10);
const body = urls.map(loc => "  <url>\n    <loc>" + escapeXml(loc) + "</loc>\n    <lastmod>" + lastmod + "</lastmod>\n  </url>").join("\n");
const xml = '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + body + "\n</urlset>\n";
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), xml);
fs.writeFileSync(path.join(ROOT, "site-pages.txt"), urls.join("\\n") + "\\n");
console.log("Generated sitemap.xml and site-pages.txt with " + urls.length + " canonical routes.");
