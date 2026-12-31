#!/usr/bin/env node
/**
 * spec-check.mjs — AC ↔ 测试/检查 追溯机检（opt-in，零 npm 依赖）。
 *
 * 用法：
 *   node scripts/spec-check.mjs <root> [--json]
 *   node scripts/spec-check.mjs --help
 *
 * 约定（opt-in，未采用不报错）：
 *   - 文档（docs/**\/*.md，跳过 history/、archive/ 与 历史/ 归档目录）里的验收标准用稳定编号 AC-###；
 *     不可自动化的条目在该行标 [manual] 并写理由（[manual] 后必须有文字）。
 *   - 测试/检查文件（docs/ 之外的文本文件）用 `@ac AC-###` 标记引用，可写多行注释。
 *   - 未发现任何 AC-### → 视为未采纳该约定，跳过并 exit 0。
 *
 * 检查：
 *   E-AC-NO-VERIFY          可机测 AC 没有任何 @ac 引用
 *   E-AC-ORPHAN-REF         @ac 引用了文档中不存在的 AC
 *   E-AC-MANUAL-NO-REASON   [manual] 没有写理由
 *   E-CONFIG-INVALID        .agents/docs.config.json 不是合法 JSON
 *
 * 配置（可选）：<root>/.agents/docs.config.json
 *   { "traceability": { "enabled": false } }  // 显式关闭
 *
 * 退出码：0 = 通过或跳过 / 1 = 有 error / 2 = 用法或根目录错误。
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const USAGE = `用法：
  node scripts/spec-check.mjs <root> [--json]
  node scripts/spec-check.mjs --help

检查 AC-### 与 @ac 标记的双向追溯（opt-in；未发现 AC-### 约定自动跳过）。
选项：
  --json    机读输出
  --help    打印本帮助（exit 0）
退出码：0 = 通过/跳过；1 = 有 error；2 = 用法或根目录错误。`;

const SKIP_DIRS = new Set([
  '.git', '.agents', '.steward', '.zcode', 'node_modules', 'tmp', 'dist', 'build', 'out',
  'coverage', '.venv', 'vendor', '.next', '.cache', 'playwright-report', 'test-results',
]);
const TEXT_EXT = new Set([
  '.js', '.mjs', '.cjs', '.ts', '.tsx', '.jsx', '.py', '.go', '.rs', '.java', '.kt', '.kts',
  '.rb', '.php', '.cs', '.sh', '.bash', '.ps1', '.sql', '.md', '.txt', '.yml', '.yaml',
  '.json', '.toml', '.feature', '.vue', '.svelte',
]);
const AC_RE = /\bAC-\d+\b/g;

function fail(code, msg) {
  console.error(`[spec-check] ${msg}`);
  process.exit(code);
}

function toPosix(p) {
  return p.split('\\').join('/');
}

function walk(dir, root, acc, { skipDocs = false } = {}) {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return acc;
  }
  for (const e of entries) {
    const full = join(dir, e.name);
    if (e.isDirectory()) {
      if (SKIP_DIRS.has(e.name)) continue;
      if (skipDocs && e.name === 'docs' && resolve(full) === resolve(root, 'docs')) continue;
      if (e.name === 'history' || e.name === 'archive' || e.name === '历史') continue;
      walk(full, root, acc, { skipDocs });
    } else if (e.isFile()) {
      acc.push(full);
    }
  }
  return acc;
}

function parseConfig(root) {
  const file = join(root, '.agents', 'docs.config.json');
  if (!existsSync(file)) return {};
  try {
    const data = JSON.parse(readFileSync(file, 'utf8'));
    return data && typeof data === 'object' ? data : {};
  } catch (err) {
    fail(2, `E-CONFIG-INVALID：${toPosix(relative(root, file))} 不是合法 JSON（${err.message}）`);
  }
}

function main() {
  const argv = process.argv.slice(2);
  if (argv.includes('--help')) {
    console.log(USAGE);
    process.exit(0);
  }
  const asJson = argv.includes('--json');
  const rest = argv.filter((a) => a !== '--json');
  if (rest.length !== 1) fail(2, '缺 <root> 参数（--help 看用法）');
  const root = resolve(rest[0]);
  if (!existsSync(root) || !statSync(root).isDirectory()) fail(2, `根目录不存在：${root}`);

  const config = parseConfig(root);
  if (config.traceability && config.traceability.enabled === false) {
    const out = { status: 'skipped', reason: 'disabled', specCount: 0, testableCount: 0, manualCount: 0, errors: [] };
    if (asJson) console.log(JSON.stringify(out, null, 2));
    else console.log('spec-check: skipped（traceability.enabled=false）');
    process.exit(0);
  }

  const spec = new Map(); // id -> { file, line, manual, manualReason }
  const errors = [];

  const docsDir = join(root, 'docs');
  if (existsSync(docsDir)) {
    for (const file of walk(docsDir, root, []).filter((f) => /\.md$/i.test(f))) {
      const rel = toPosix(relative(root, file));
      let text;
      try { text = readFileSync(file, 'utf8').replace(/\r\n/g, '\n'); } catch { continue; }
      const lines = text.split('\n');
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const ids = [...new Set(line.match(AC_RE) ?? [])];
        if (ids.length === 0) continue;
        const manualMatch = line.match(/\[manual\]/i);
        const after = manualMatch ? line.slice(manualMatch.index + manualMatch[0].length).trim() : '';
        const manual = Boolean(manualMatch);
        for (const id of ids) {
          const prev = spec.get(id);
          const entry = {
            file: prev?.file ?? rel,
            line: prev?.line ?? i + 1,
            manual: Boolean(prev?.manual || manual),
            manualReason: prev?.manualReason || after,
          };
          spec.set(id, entry);
          if (manual && !/[\p{L}\p{N}]/u.test(after)) {
            errors.push({
              code: 'E-AC-MANUAL-NO-REASON',
              message: `${rel}:${i + 1} ${id} 标了 [manual] 但没有写理由`,
            });
          }
        }
      }
    }
  }

  const refs = new Map(); // id -> [{file,line}]
  for (const file of walk(root, root, [], { skipDocs: true })) {
    const ext = (file.match(/\.[^.\\/]+$/)?.[0] ?? '').toLowerCase();
    if (!TEXT_EXT.has(ext)) continue;
    let st;
    try { st = statSync(file); } catch { continue; }
    if (st.size > 1024 * 1024) continue;
    let text;
    try { text = readFileSync(file, 'utf8'); } catch { continue; }
    if (!text.includes('@ac')) continue;
    const rel = toPosix(relative(root, file));
    const lines = text.replace(/\r\n/g, '\n').split('\n');
    for (let i = 0; i < lines.length; i++) {
      const at = lines[i].indexOf('@ac');
      if (at < 0) continue;
      const ids = [...new Set(lines[i].slice(at).match(AC_RE) ?? [])];
      for (const id of ids) {
        if (!refs.has(id)) refs.set(id, []);
        refs.get(id).push({ file: rel, line: i + 1 });
      }
    }
  }

  if (spec.size === 0) {
    const out = { status: 'skipped', reason: 'no-ac-ids', specCount: 0, testableCount: 0, manualCount: 0, errors: [] };
    if (asJson) console.log(JSON.stringify(out, null, 2));
    else console.log('spec-check: skipped（未发现 AC-### 约定，opt-in）');
    process.exit(0);
  }

  let testableCount = 0;
  let manualCount = 0;
  for (const [id, entry] of spec) {
    if (entry.manual) { manualCount++; continue; }
    testableCount++;
    if (!refs.has(id)) {
      errors.push({
        code: 'E-AC-NO-VERIFY',
        message: `${id}（${entry.file}:${entry.line}）是可机测 AC，但没有 @ac ${id} 引用`,
      });
    }
  }
  for (const [id, list] of refs) {
    if (spec.has(id)) continue;
    for (const r of list) {
      errors.push({
        code: 'E-AC-ORPHAN-REF',
        message: `${r.file}:${r.line} @ac 引用了不存在的 ${id}`,
      });
    }
  }

  const status = errors.length ? 'fail' : 'pass';
  if (asJson) {
    console.log(JSON.stringify({
      status,
      root: toPosix(root),
      specCount: spec.size,
      testableCount,
      manualCount,
      referencedCount: [...refs.keys()].filter((id) => spec.has(id)).length,
      errors,
    }, null, 2));
  } else {
    if (errors.length) {
      for (const e of errors) console.error(`[spec-check] ${e.code}: ${e.message}`);
    }
    console.log(`spec-check: ${status.toUpperCase()}（AC=${spec.size}，可机测=${testableCount}，manual=${manualCount}，error=${errors.length}）`);
  }
  process.exit(errors.length ? 1 : 0);
}

main();
