#!/usr/bin/env node
// Neo Pixel Assault — function / variable / dependency index generator
// (v27 Phase 1). Dependency-free, read-only with respect to game code:
// it only READS the runtime JS files and WRITES the index document.
//
// Output: docs/dev-efficiency/index-functions.md
//
// For each runtime JS file it lists:
//   - top-level function declarations (name, start line, span in lines)
//   - top-level variables (const/let/var at brace depth 0)
//   - globals each file consumes that another runtime file defines
//     (the cross-file dependency edges of this script-tag architecture)
//
// Parsing is the same lightweight tokenizer approach as
// tools/measure.mjs (comments and string/template literals are
// scrubbed). Heuristic, not a full parser — regenerate and diff to
// detect drift; do not hand-edit the output.
//
// Determinism (review fix R08): the output embeds no date and no
// other run-dependent value, so two runs over the same tree produce
// byte-identical output and a regeneration diff shows content drift
// only.
//
// Parser limits and dependency-candidate caveats (review fix R09):
//   - regex literals are not recognized: a literal containing a
//     quote, backtick, or comment opener can desynchronize the
//     scrubber for the rest of the file
//   - template literals: `${ ... }` nesting (including nested
//     templates) is not tracked — the literal ends at the first
//     unescaped backtick
//   - the census sees only line-anchored `function name(` and the
//     FIRST declarator of each `const|let|var` statement; methods,
//     getters, destructured declarations, and later declarators of
//     a multi-declaration statement are missed
//   - cross-file "dependencies" are name-match candidates: a name
//     used in a file and defined at another file's top level. Common
//     words produce false positives, and dynamic access (window[x],
//     eval, script-order side effects) produces false negatives.
//     Confirm every edge against the real source before relying on
//     it. Parser behavior is pinned by tests/dev-efficiency/tools-qa.mjs.
//
// Usage: node tools/index-functions.mjs [--stdout]

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'docs', 'dev-efficiency', 'index-functions.md');

const FILES = ['sprites2.js', 'portraits.js', 'noise-v4.js', 'game-defs.js', 'sprite-pipeline.js', 'enemy-defs.js', 'enemy-patterns.js', 'game-pwa.js', 'cutscenes.js', 'game-audio.js', 'boss-core.js', 'boss-noise.js', 'boss-meteoros.js', 'boss-support.js', 'background.js', 'story2.js', 'game.js', 'opening.js', 'developer-portal.js', 'sw.js'];

function scrub(src) {
  let out = '';
  let i = 0;
  const n = src.length;
  let state = 'code';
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
    } else {
      const quote = state === 'sq' ? "'" : state === 'dq' ? '"' : '`';
      if (c === '\\') { out += '  '; i += 2; }
      else if (c === quote) { state = 'code'; out += ' '; i += 1; }
      else { out += c === '\n' ? '\n' : ' '; i += 1; }
    }
  }
  return out;
}

// Extract top-level declarations from scrubbed source.
function analyze(src) {
  const clean = scrub(src);
  const lines = clean.split('\n');
  const functions = []; // {name, line, span}
  const variables = []; // {name, line, kind}
  let depth = 0;
  let fnStart = -1;
  let fnName = null;
  let pendingFn = null; // name of function whose '{' has not been seen
  for (let li = 0; li < lines.length; li += 1) {
    const line = lines[li];
    if (depth === 0) {
      const fm = /^\s*(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/.exec(line);
      if (fm) pendingFn = fm[1];
      const vm = /^\s*(const|let|var)\s+([A-Za-z_$][\w$]*)/.exec(line);
      if (vm) variables.push({ name: vm[2], line: li + 1, kind: vm[1] });
      const cm = /^\s*class\s+([A-Za-z_$][\w$]*)/.exec(line);
      if (cm) variables.push({ name: cm[1], line: li + 1, kind: 'class' });
    }
    for (const ch of line) {
      if (ch === '{') {
        depth += 1;
        if (pendingFn && depth === 1 && fnStart < 0) {
          fnStart = li; fnName = pendingFn; pendingFn = null;
        }
      } else if (ch === '}') {
        depth -= 1;
        if (depth === 0 && fnStart >= 0) {
          functions.push({ name: fnName, line: fnStart + 1, span: li - fnStart + 1 });
          fnStart = -1; fnName = null;
        }
      }
    }
    if (depth === 0 && !line.includes('function')) pendingFn = null;
  }
  return { functions, variables, clean };
}

const perFile = new Map();
const definedIn = new Map(); // global name -> file
for (const f of FILES) {
  const abs = path.join(ROOT, f);
  if (!fs.existsSync(abs)) continue;
  const src = fs.readFileSync(abs, 'utf8');
  const a = analyze(src);
  perFile.set(f, { ...a, raw: src });
  for (const fn of a.functions) if (!definedIn.has(fn.name)) definedIn.set(fn.name, f);
  for (const v of a.variables) if (!definedIn.has(v.name)) definedIn.set(v.name, f);
}

// Cross-file usage: a file "uses" a global if the identifier appears in
// its scrubbed source and is defined by a different runtime file.
const edges = [];
for (const [f, a] of perFile) {
  const used = new Map(); // name -> defining file
  const idents = a.clean.match(/\b[A-Za-z_$][\w$]{2,}\b/g) || [];
  for (const id of new Set(idents)) {
    const def = definedIn.get(id);
    if (def && def !== f) used.set(id, def);
  }
  for (const [name, def] of [...used.entries()].sort()) edges.push({ from: f, name, def });
}

let md = `# 関数・変数・依存関係 索引（自動生成）

> 生成: \`node tools/index-functions.mjs\`。
> このファイルは自動生成です。手で編集しないでください。
> 生成結果に日付等の実行依存値は含みません（再生成 diff は内容の差分だけを表します）。
> パースは簡易トークナイザ（コメント・文字列を除去）によるヒューリスティックです。
> 制約: 正規表現リテラルは認識しません（引用符・バッククォート・コメント開始記号を
> 含むリテラルは以降の走査をずらすことがあります）。テンプレートリテラルの
> \`\${ ... }\` のネストは追跡しません（最初の未エスケープのバッククォートで終了）。
> 関数・変数の census は行頭の宣言と \`const|let|var\` の最初の宣言子のみが対象で、
> メソッド・getter・分割代入・2つ目以降の宣言子は取りこぼします。
> 「ファイル間依存」は名前一致による候補であり、偽陽性（同名ローカル等）と
> 偽陰性（動的アクセス等）を含みます。依存として扱う前に実コードで確認してください。
>
> 読み方の注意:
> - \`opening.js\` は ES モジュールです。そのトップレベル名はモジュールスコープであり
>   グローバルではありません。「ファイル間依存」で opening.js が利用側に挙がる項目は、
>   同名のモジュール内ローカルである可能性が高く、実依存ではありません。
> - \`developer-portal.js\` は全体が IIFE で包まれているため、トップレベル宣言は 0 件に
>   なります。game.js のグローバル lexical binding を共有して読む設計です（ファイル冒頭
>   コメント参照）。
> - \`playing\` のような一般的な語は同名ローカル変数でも一致します。依存として扱う前に
>   実コードで確認してください。

## ファイル間依存（他ファイルが定義するグローバルの利用）

| 利用側 | 名前 | 定義側 |
|---|---|---|
`;
for (const e of edges) md += `| ${e.from} | \`${e.name}\` | ${e.def} |\n`;
if (!edges.length) md += '| （なし） | | |\n';

for (const [f, a] of perFile) {
  md += `\n## ${f}\n\n`;
  md += `トップレベル関数 ${a.functions.length} 件 / トップレベル変数 ${a.variables.length} 件。\n\n`;
  md += '### 関数\n\n| 関数 | 開始行 | 行数 |\n|---|---|---|\n';
  for (const fn of a.functions) md += `| \`${fn.name}\` | ${fn.line} | ${fn.span} |\n`;
  md += '\n### 変数\n\n| 変数 | 行 | 種別 |\n|---|---|---|\n';
  for (const v of a.variables) md += `| \`${v.name}\` | ${v.line} | ${v.kind} |\n`;
}

if (process.argv.includes('--stdout')) {
  process.stdout.write(md);
} else {
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, md);
  console.log(`wrote ${path.relative(ROOT, OUT)} (${md.split('\n').length} lines)`);
}
