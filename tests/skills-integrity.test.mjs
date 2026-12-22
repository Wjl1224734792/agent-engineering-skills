/**
 * 技能完整性契约（防断链）。
 *
 * 每个技能的 SKILL.md 与 references/*.md 里指向仓库内文件的相对链接都必须可达；
 * 声明了的 scripts/ 目录必须非空。断链会让任何 harness 读到的技能成为半残。
 */
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SKILLS = join(ROOT, 'skills');

function mdFiles(dir, acc = []) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) mdFiles(p, acc);
    else if (/\.md$/i.test(e.name)) acc.push(p);
  }
  return acc;
}

/** 提取 markdown 相对链接（跳过外链、纯锚点、代码围栏）。 */
function links(text) {
  const out = [];
  let fence = false;
  text.split('\n').forEach((line, i) => {
    if (/^\s*(```|~~~)/.test(line)) { fence = !fence; return; }
    if (fence) return;
    for (const m of line.matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)) {
      const t = m[1];
      if (/^(https?:|mailto:|#)/i.test(t)) continue;
      out.push({ target: t.split('#')[0], line: i + 1 });
    }
  });
  return out.filter((x) => x.target);
}

test('每个技能的 markdown 相对链接全部可达', () => {
  const broken = [];
  for (const entry of readdirSync(SKILLS, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    for (const file of mdFiles(join(SKILLS, entry.name))) {
      const text = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
      for (const l of links(text)) {
        const abs = join(dirname(file), l.target);
        if (!existsSync(abs)) broken.push(`${file.slice(ROOT.length + 1).replace(/\\/g, '/')}:${l.line} → ${l.target}`);
      }
    }
  }
  assert.deepEqual(broken, [], `断链：\n${broken.join('\n')}`);
});

test('技能内脚本目录非空，.mjs 的 import 目标存在', () => {
  const issues = [];
  for (const entry of readdirSync(SKILLS, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const scriptsDir = join(SKILLS, entry.name, 'scripts');
    if (!existsSync(scriptsDir) || !statSync(scriptsDir).isDirectory()) continue;
    const files = readdirSync(scriptsDir).filter((f) => /\.(mjs|js|py)$/i.test(f));
    assert.ok(files.length > 0, `${entry.name}/scripts/ 存在但没有可执行脚本`);
    for (const f of files.filter((name) => name.endsWith('.mjs'))) {
      const text = readFileSync(join(scriptsDir, f), 'utf8');
      for (const m of text.matchAll(/from\s+'(\.{1,2}\/[^']+)'/g)) {
        const target = join(scriptsDir, m[1]);
        if (!existsSync(target)) issues.push(`${entry.name}/scripts/${f} → ${m[1]}`);
      }
    }
  }
  assert.deepEqual(issues, [], `技能内脚本 import 目标缺失：\n${issues.join('\n')}`);
});

test('仓库根级路线图 / PRD / FRD 文档相对链接可达', () => {
  const rootFiles = [
    'AGENTS.md', 'README.md', 'README.en.md', 'ROADMAP.md',
    'prd/PRD-路线图与分期文档支持.md',
    'prd/PRD-质量验证与技能评测.md',
    'frd/FRD-路线图与分期文档支持.md',
    'frd/FRD-质量验证与技能评测.md',
  ];
  const broken = [];
  for (const rel of rootFiles) {
    const abs = join(ROOT, rel);
    if (!existsSync(abs)) { if (rel !== 'AGENTS.md' && rel !== 'README.md') broken.push(`${rel}: 文件缺失`); continue; }
    const text = readFileSync(abs, 'utf8').replace(/\r\n/g, '\n');
    for (const l of links(text)) {
      const target = join(dirname(abs), l.target);
      if (!existsSync(target)) broken.push(`${rel}:${l.line} → ${l.target}`);
    }
  }
  assert.deepEqual(broken, [], `根级文档断链：\n${broken.join('\n')}`);
});

test('没有技能残留宿主专有字段（frontmatter 只用 Agent Skills 标准键）', () => {
  const ALLOWED = new Set(['name', 'description', 'license', 'compatibility', 'metadata', 'allowed-tools']);
  const bad = [];
  for (const entry of readdirSync(SKILLS, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const file = join(SKILLS, entry.name, 'SKILL.md');
    const text = readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
    const m = text.match(/^---\n([\s\S]*?)\n---\n/);
    if (!m) continue;
    for (const line of m[1].split('\n')) {
      const key = line.match(/^([A-Za-z][\w-]*):/)?.[1];
      if (key && !ALLOWED.has(key)) bad.push(`${entry.name}: ${key}`);
    }
  }
  assert.deepEqual(bad, [], `非标准 frontmatter 键：${bad.join(', ')}`);
});

test('团队 / 平台统一 --strict 接入说明同步到四处', () => {
  const files = [
    'skills/project-lifecycle/references/host-adapters.md',
    'skills/project-lifecycle/references/documentation.md',
    'README.md',
    'README.en.md',
  ];
  const missing = [];
  for (const rel of files) {
    const abs = join(ROOT, rel);
    if (!existsSync(abs)) { missing.push(`${rel}: 文件缺失`); continue; }
    const text = readFileSync(abs, 'utf8');
    if (!text.includes('--strict') || !text.includes('pre-commit')) {
      missing.push(`${rel}: 缺 --strict / pre-commit 接入说明`);
    }
  }
  assert.deepEqual(missing, [], `统一 --strict 接入说明缺失：\n${missing.join('\n')}`);
});
