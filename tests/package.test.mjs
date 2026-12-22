/**
 * npm 包装契约（防漂移）。
 *
 * package.json 是 npx 安装入口：bin 必须指向真实文件，files 必须带上
 * skills/ 与 scripts/，版本必须与 CHANGELOG 最新节一致，且不得引入运行时依赖。
 */
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));

test('npm 包版本与 CHANGELOG 最新版本一致', () => {
  assert.match(pkg.version, /^\d+\.\d+\.\d+$/, 'version 必须是 x.y.z');
  const changelog = readFileSync(join(ROOT, 'CHANGELOG.md'), 'utf8');
  const latest = changelog.match(/^## \[(\d+\.\d+\.\d+)\]/m);
  assert.ok(latest, 'CHANGELOG 顶部缺版本节');
  assert.equal(latest[1], pkg.version, 'package.json 版本与 CHANGELOG 最新版本不一致');
});

test('npm 包带 CLI、技能与脚本，且零运行时依赖', () => {
  for (const field of ['skills/', 'scripts/', 'install.mjs']) {
    assert.ok(pkg.files.includes(field), `files 缺 ${field}`);
  }
  const bin = pkg.bin?.['agent-engineering-skills'];
  assert.ok(bin, '缺 bin.agent-engineering-skills');
  assert.ok(existsSync(join(ROOT, bin)), `bin 指向不存在的文件：${bin}`);
  assert.equal(pkg.dependencies, undefined, '不得引入运行时依赖');
});

test('package.json 显式声明 ESM（type=module）', () => {
  assert.equal(pkg.type, 'module', 'package.json 顶层必须声明 "type": "module"');
});
