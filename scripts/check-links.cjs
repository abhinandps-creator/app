#!/usr/bin/env node
"use strict";

const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const siteOrigin = "https://docuworko.online";
const htmlFiles = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "node_modules" || entry.name === "scripts" || entry.name === "zeroupload") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.isFile() && entry.name.toLowerCase().endsWith(".html")) htmlFiles.push(full);
  }
}

function resolveAsset(urlPath) {
  let decoded;
  try { decoded = decodeURIComponent(urlPath); }
  catch { return null; }
  const clean = decoded.replace(/^\/+/, "");
  const base = path.resolve(root, clean);
  if (!base.startsWith(root + path.sep) && base !== root) return null;
  const candidates = [base];
  if (!path.extname(base)) {
    candidates.push(base + ".html", path.join(base, "index.html"));
  } else if (path.basename(base).toLowerCase() === "index.html") {
    candidates.push(base);
  }
  return candidates.find(candidate => fs.existsSync(candidate) && fs.statSync(candidate).isFile()) || null;
}

walk(root);
const errors = [];
for (const file of htmlFiles) {
  const source = fs.readFileSync(file, "utf8");
  const relative = path.relative(root, file).split(path.sep).join("/");
  const baseUrl = new URL("/" + relative, siteOrigin);
  const attrPattern = /\b(?:href|src|poster)\s*=\s*(["'])(.*?)\1/gi;
  let match;
  while ((match = attrPattern.exec(source))) {
    const value = match[2].trim();
    if (!value || value.startsWith("#") || /^(?:mailto:|tel:|javascript:|data:|blob:)/i.test(value)) continue;
    let url;
    try { url = new URL(value, baseUrl); }
    catch { errors.push(relative + ": invalid URL " + value); continue; }
    if (url.origin !== siteOrigin) continue;
    const target = resolveAsset(url.pathname);
    if (!target) {
      errors.push(relative + ": missing local target " + url.pathname);
      continue;
    }
    if (url.hash && url.pathname === "/" && url.searchParams.has("tool")) {
      let fragment;
      try { fragment = decodeURIComponent(url.hash.slice(1)); }
      catch { errors.push(relative + ": invalid URL fragment " + url.hash); continue; }
      const targetSource = fs.readFileSync(target, "utf8");
      const hasFragment = [...targetSource.matchAll(/\b(?:id|name)\s*=\s*(["\x27])(.*?)\1/gi)]
        .some(attribute => attribute[2] === fragment);
      if (!hasFragment) errors.push(relative + ": missing fragment " + url.hash + " in " + path.relative(root, target).split(path.sep).join("/"));
    }
  }
}

if (errors.length) {
  console.error("DocuWorko internal-link check failed:");
  for (const error of errors) console.error(" - " + error);
  process.exit(1);
}
console.log("DocuWorko internal-link check passed (" + htmlFiles.length + " HTML pages scanned).");
