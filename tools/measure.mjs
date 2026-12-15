#!/usr/bin/env node
// Neo Pixel Assault — code size / complexity measurement (v27 Phase 2,
// definitions and missing-file handling pinned down by review fix R10).
//
// Dependency-free, read-only. Reports per file:
//   lines        total lines (newline count, plus 1 if the file does
//                not end with a newline — `wc -l` counts newlines only,
//                so a final unterminated line differs by one)
//   codeLines    for JS: lines that are neither blank nor comment-only
//                AFTER scrubbing (see below); for other files: non-blank
//                lines of the raw text
//   functions    `function name(` declarations + `const|let|var name =
//                (args) =>` arrow assignments + `= function` assignments
//                (all nesting levels; methods, getters, and anonymous
//                callbacks are NOT counted)
//   longestFn    longest depth-0 `function` span in lines (brace
//                tracking over the scrubbed source)
//   maxDepth     maximum brace nesting depth in the scrubbed source
//                (a complexity proxy, not a cyclomatic complexity)
//
// Measured targets:
//   (default)      the 11 runtime files in DEFAULT_FILES below — this
//                  is the set behind the baseline table in
//                  docs/dev-efficiency/baseline.md
//   --extended     the runtime set + tools/*.mjs|js + tests/**/*.js|mjs
//   [file ...]     exactly the files named (paths resolve against the
//                  repo root unless absolute)
//
// Reproduction:
//   node tools/measure.mjs              # baseline runtime table
//   node tools/measure.mjs --extended   # extended totals
//   node tools/measure.mjs --json game.js
//
// Missing files: a file named explicitly on the command line that
// does not exist is reported as `MISSING: <path>` on stderr and the
// exit code is 2 (results for the files that do exist are still
// printed). A missing member of the default/extended set is noted on
// stderr and skipped without failing — the set is a list of paths
// this repo is expected to have, and an absent optional member must
// not break trend measurement on other checkouts.
//
// Parsing limits (shared with tools/index-functions.mjs): the
// scrubber is a lightweight tokenizer that blanks comments and
// string/template literals while preserving newlines. It is a
// heuristic proxy, not a full parser:
//   - regex literals are not recognized: a `/.../ ` literal containing
//     a quote, backtick, or comment opener can desynchronize the
//     scrubber for the rest of the file
//   - template literals: `${ ... }` nesting (including nested
//     templates) is not tracked — the literal ends at the first
//     unescaped backtick
//   - only the first declarator of a multi-declaration statement and
//     line-anchored declarations are seen by the census regexes
// Treat the numbers as trend indicators; verify any single value
// against the real source before acting on it. Parser behavior on
// these constructs is pinned by tests/dev-efficiency/tools-qa.mjs.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const DEFAULT_FILES = [
  'game-defs.js', 'sprite-pipeline.js', 'enemy-defs.js', 'enemy-patterns.js', 'game-pwa.js', 'cutscenes.js', 'game-audio.js', 'boss-core.js', 'boss-noise.js', 'boss-meteoros.js', 'boss-support.js', 'background.js', 'story2.js', 'game.js', 'index.html', 'styles.css', 'sw.js', 'opening.js',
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

function collectExtended() {
  const found = new Set(DEFAULT_FILES);
  const walk = (dir, prefix) => {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      const rel = prefix ? `${prefix}/${ent.name}` : ent.name;
      if (ent.isDirectory()) walk(path.join(dir, ent.name), rel);
      else if (/\.(js|mjs)$/.test(ent.name)) found.add(rel);
    }
  };
  for (const top of ['tools', 'tests']) {
    const abs = path.join(ROOT, top);
    if (fs.existsSync(abs)) walk(abs, top);
  }
  return [...found].sort();
}

const args = process.argv.slice(2);
const asJson = args.includes('--json');
const extended = args.includes('--extended');
const files = args.filter((a) => a !== '--json' && a !== '--extended');
const explicit = files.length > 0;
const wanted = explicit ? files : extended ? collectExtended() : DEFAULT_FILES;
let missingExplicit = 0;
const targets = [];
for (const f of wanted) {
  const abs = path.isAbsolute(f) ? f : path.join(ROOT, f);
  if (fs.existsSync(abs)) {
    targets.push({ rel: f, abs });
  } else if (explicit) {
    console.error(`MISSING: ${f}`);
    missingExplicit += 1;
  } else {
    console.error(`note: set member not found, skipped: ${f}`);
  }
}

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

if (missingExplicit > 0) process.exit(2);
