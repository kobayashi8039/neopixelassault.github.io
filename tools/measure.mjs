#!/usr/bin/env node
// Neo Pixel Assault — code size / complexity measurement (v27 Phase 2).
//
// Dependency-free, read-only. Reports per file:
//   lines        total lines (wc -l equivalent: newline count + final line)
//   codeLines    lines that are neither blank nor comment-only
//   functions    named function declarations + const-assigned arrow functions
//   longestFn    longest top-level function span in lines (brace tracking)
//   maxDepth     maximum brace nesting depth (complexity proxy)
//
// Parsing is a lightweight tokenizer that skips comments and string /
// template literals. It is a heuristic proxy, not a full parser — good
// enough for trend tracking, which is what the baseline uses it for.
//
// Usage:
//   node tools/measure.mjs [--json] [file ...]
// With no files, measures the main runtime + tools + tests set.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const DEFAULT_FILES = [
  'game.js', 'index.html', 'styles.css', 'sw.js', 'opening.js',
  'portraits.js', 'sprites2.js', 'developer-portal.js', 'noise-v4.js',
  'manifest.webmanifest',
];

// Strip comments and string/template literals, preserving newlines so
// line numbers stay aligned. Returns the scrubbed source.
function scrub(src) {
  let out = '';
  let i = 0;
  const n = src.length;
  let state = 'code'; // code | line | block | sq | dq | tpl
  while (i < n) {
    const c = src[i];
    const c2 = i + 1 < n ? src[i + 1] : '';
    if (state === 'code') {
      if (c === '/' && c2 === '/') { state = 'line'; out += '  '; i += 2; }
      else if (c === '/' && c2 === '*') { state = 'block'; out += '  '; i += 2; }
      else if (c === "'") { state = 'sq'; out += ' '; i += 1; }
      else if (c === '"') { state = 'dq'; out += ' '; i += 1; }
      else if (c === '`') { state = 'tpl'; out += ' '; i += 1; }
      else { out += c; i += 1; }
    } else if (state === 'line') {
      if (c === '\n') { state = 'code'; out += '\n'; } else { out += ' '; }
      i += 1;
    } else if (state === 'block') {
      if (c === '*' && c2 === '/') { state = 'code'; out += '  '; i += 2; }
      else { out += c === '\n' ? '\n' : ' '; i += 1; }
    } else if (state === 'sq' || state === 'dq' || state === 'tpl') {
      const quote = state === 'sq' ? "'" : state === 'dq' ? '"' : '`';
      if (c === '\\') { out += '  '; i += 2; }
      else if (c === quote) { state = 'code'; out += ' '; i += 1; }
      else { out += c === '\n' ? '\n' : ' '; i += 1; }
    }
  }
  return out;
}

function measureFile(absPath) {
  const raw = fs.readFileSync(absPath, 'utf8');
  const lines = raw.split('\n');
  const totalLines = raw.endsWith('\n') ? lines.length - 1 : lines.length;
  const isJs = /\.(js|mjs)$/.test(absPath);
  if (!isJs) {
    const codeLines = lines.filter((l) => l.trim().length > 0).length;
    return { lines: totalLines, codeLines, functions: null, longestFn: null, maxDepth: null };
  }
  const clean = scrub(raw);
  const cleanLines = clean.split('\n');
  const codeLines = cleanLines.filter((l) => l.trim().length > 0).length;

  // Function census: `function name(` declarations and
  // `const|let|var name = (args) =>` / `= function` assignments.
  const fnDecl = (clean.match(/\bfunction\s+[A-Za-z_$][\w$]*\s*\(/g) || []).length;
  const fnArrow = (clean.match(/\b(?:const|let|var)\s+[A-Za-z_$][\w$]*\s*=\s*(?:\([^)]*\)|[A-Za-z_$][\w$]*)\s*=>/g) || []).length;
  const fnAssign = (clean.match(/\b(?:const|let|var)\s+[A-Za-z_$][\w$]*\s*=\s*function\b/g) || []).length;

  // Brace tracking: max depth + longest top-level function span.
  let depth = 0;
  let maxDepth = 0;
  let longestFn = 0;
  let fnStart = -1; // line index where current depth-0 function began
  let pendingFn = false; // saw `function` at depth 0, waiting for its `{`
  const lineArr = clean.split('\n');
  for (let li = 0; li < lineArr.length; li += 1) {
    const line = lineArr[li];
    if (depth === 0 && /\bfunction\b/.test(line)) pendingFn = true;
    for (const ch of line) {
      if (ch === '{') {
        depth += 1;
        if (depth > maxDepth) maxDepth = depth;
        if (pendingFn && depth === 1 && fnStart < 0) { fnStart = li; pendingFn = false; }
      } else if (ch === '}') {
        depth -= 1;
        if (depth === 0 && fnStart >= 0) {
          const span = li - fnStart + 1;
          if (span > longestFn) longestFn = span;
          fnStart = -1;
        }
      }
    }
    if (depth === 0) pendingFn = false;
  }
  return {
    lines: totalLines,
    codeLines,
    functions: fnDecl + fnArrow + fnAssign,
    fnDecl,
    longestFn,
    maxDepth,
  };
}

const args = process.argv.slice(2);
const asJson = args.includes('--json');
const files = args.filter((a) => a !== '--json');
const targets = (files.length ? files : DEFAULT_FILES)
  .map((f) => ({ rel: f, abs: path.isAbsolute(f) ? f : path.join(ROOT, f) }))
  .filter((t) => fs.existsSync(t.abs));

const rows = targets.map((t) => ({ file: t.rel, ...measureFile(t.abs) }));
const totals = rows.reduce((acc, r) => ({
  lines: acc.lines + r.lines,
  codeLines: acc.codeLines + r.codeLines,
  functions: acc.functions + (r.functions || 0),
}), { lines: 0, codeLines: 0, functions: 0 });

if (asJson) {
  console.log(JSON.stringify({ files: rows, totals }, null, 2));
} else {
  const pad = (s, w) => String(s).padEnd(w);
  const padL = (s, w) => String(s).padStart(w);
  console.log(`${pad('file', 24)}${padL('lines', 8)}${padL('code', 8)}${padL('funcs', 7)}${padL('longestFn', 11)}${padL('maxDepth', 10)}`);
  for (const r of rows) {
    console.log(`${pad(r.file, 24)}${padL(r.lines, 8)}${padL(r.codeLines, 8)}${padL(r.functions ?? '-', 7)}${padL(r.longestFn ?? '-', 11)}${padL(r.maxDepth ?? '-', 10)}`);
  }
  console.log(`${pad('TOTAL (listed)', 24)}${padL(totals.lines, 8)}${padL(totals.codeLines, 8)}${padL(totals.functions, 7)}`);
}
