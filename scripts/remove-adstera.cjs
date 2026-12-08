#!/usr/bin/env node
'use strict';

// Remove the three legacy Adsterra placements from every DocuWorko HTML page.
// ZIP packages are source inputs, so this runs after extraction on each build.
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const ignored = new Set(['.git', 'node_modules', 'zeroupload']);
const patterns = [
  /<div\b[^>]*class\s*=\s*['"][^'"]*\bdw-ad-slot\b[^'"]*['"][^>]*>[\s\S]*?container-84cc6ab4e5a44ddd105fad0e05bba8ff[\s\S]*?<\/div>\s*<\/div>/gi,
  /<div\b[^>]*class\s*=\s*['"][^'"]*\bdw-ad-slot\b[^'"]*['"][^>]*>[\s\S]*?1782a0478c8ece5943aea34e60b96092[\s\S]*?<\/div>/gi,
  /<script\b[^>]*>[\s\S]*?\batOptions\s*=\s*\{[\s\S]*?['"]1782a0478c8ece5943aea34e60b96092['"][\s\S]*?<\/script>/gi,
  /<script\b[^>]*\bsrc\s*=\s*['"]https?:\/\/bauval\.org\/[^'"]+['"][^>]*>\s*<\/script>/gi,
  /<div\b[^>]*\bid\s*=\s*['"]container-84cc6ab4e5a44ddd105fad0e05bba8ff['"][^>]*>\s*<\/div>/gi
];

let scanned = 0;
let changed = 0;

function visit(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.isDirectory() && ignored.has(entry.name)) continue;
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      visit(file);
      continue;
    }
    if (!entry.isFile() || !entry.name.toLowerCase().endsWith('.html')) continue;

    scanned += 1;
    const original = fs.readFileSync(file, 'utf8');
    let cleaned = original;
    for (const pattern of patterns) cleaned = cleaned.replace(pattern, '');
    if (/bauval\.org|1782a0478c8ece5943aea34e60b96092|410541886c8bec23ba5195c8d1d5c99c|84cc6ab4e5a44ddd105fad0e05bba8ff|container-84cc6ab4e5a44ddd105fad0e05bba8ff/i.test(cleaned)) {
      throw new Error('Adsterra code remains in ' + path.relative(root, file));
    }
    if (cleaned !== original) {
      fs.writeFileSync(file, cleaned);
      changed += 1;
      console.log('Removed Adsterra code: ' + path.relative(root, file));
    }
  }
}

visit(root);
console.log('Adsterra cleanup checked ' + scanned + ' HTML files; cleaned ' + changed + '.');
