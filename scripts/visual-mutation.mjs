#!/usr/bin/env node
// 视觉快照的反向对照：故意改动布局间距变量（侧边栏宽度），证明快照测试会失败并保留失败截图；
// 运行结束后无论成败都恢复源码并重新构建，保证仓库状态可重复。
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tokenFile = path.join(root, 'src', 'styles', 'tokens.css');
const original = fs.readFileSync(tokenFile, 'utf8');
const needle = '--wb-sider-width: 232px;';
const mutatedValue = '--wb-sider-width: 280px;';
const evidenceDir = path.join(root, 'docs', 'evidence');
const checksDir = path.join(root, 'docs', 'checks');
const logFile = path.join(checksDir, 'visual-mutation.log');

if (!original.includes(needle)) {
  console.error('找不到可改动的间距变量：' + needle);
  process.exit(2);
}

fs.mkdirSync(evidenceDir, { recursive: true });
fs.mkdirSync(checksDir, { recursive: true });

function run(command, args) {
  const result = spawnSync(command, args, { cwd: root, encoding: 'utf8', shell: true });
  const output = (result.stdout || '') + (result.stderr || '');
  return { code: typeof result.status === 'number' ? result.status : 1, output };
}

function collectArtifacts(dir) {
  const found = [];
  if (!fs.existsSync(dir)) return found;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) found.push(...collectArtifacts(full));
    else if (/(diff|actual|expected)\.png$/.test(entry.name)) found.push(full);
  }
  return found;
}

const steps = [];
let failedAsExpected = false;
let restored = false;

try {
  fs.rmSync(path.join(root, 'test-results'), { recursive: true, force: true });
  fs.writeFileSync(tokenFile, original.replace(needle, mutatedValue));
  steps.push('1) 将 ' + needle + ' 改为 ' + mutatedValue);

  const build = run('pnpm', ['run', 'build']);
  steps.push('2) 改动后重新构建：EXIT ' + build.code);
  if (build.code !== 0) throw new Error(build.output.slice(-1500));

  const failing = run('npx', ['playwright', 'test', 'e2e/visual.spec.ts', '--project=chromium', '--reporter=line']);
  steps.push('3) 改动后运行视觉快照：EXIT ' + failing.code + '（期望非 0）');
  const summary = failing.output
    .split('\n')
    .filter((line) => /pixels|ratio|Expected|Received|diff|failed/i.test(line))
    .slice(0, 10)
    .join('\n');
  if (summary) steps.push(summary);
  failedAsExpected = failing.code !== 0;

  const artifacts = collectArtifacts(path.join(root, 'test-results'));
  for (const artifact of artifacts) {
    const suffix = artifact.endsWith('-diff.png') ? 'diff' : artifact.endsWith('-actual.png') ? 'actual' : 'expected';
    fs.copyFileSync(artifact, path.join(evidenceDir, 'visual-mutation-' + suffix + '.png'));
  }
  steps.push('4) 归档失败对照图：' + artifacts.length + ' 个 PNG → docs/evidence/');
} finally {
  fs.writeFileSync(tokenFile, original);
  steps.push('5) 已还原 ' + needle);
  const rebuild = run('pnpm', ['run', 'build']);
  const restoreRun = run('npx', ['playwright', 'test', 'e2e/visual.spec.ts', '--project=chromium', '--reporter=line']);
  steps.push('6) 还原后重新构建：EXIT ' + rebuild.code);
  steps.push('7) 还原后视觉快照：EXIT ' + restoreRun.code + '（期望 0）');
  restored = rebuild.code === 0 && restoreRun.code === 0;
  steps.push(failedAsExpected ? 'RESULT: 快照按预期失败（反向对照成立）' : 'RESULT: FAIL —— 修改间距后快照仍然通过');
  steps.push(restored ? 'RESULT: 还原后快照重新通过' : 'RESULT: FAIL —— 还原后快照仍失败');
  fs.writeFileSync(logFile, ['视觉快照反向对照 ' + new Date().toISOString(), ...steps].join('\n') + '\n');
}

console.log(steps.join('\n'));
process.exit(failedAsExpected && restored ? 0 : 1);