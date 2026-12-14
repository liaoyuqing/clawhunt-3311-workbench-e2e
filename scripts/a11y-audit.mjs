#!/usr/bin/env node
// 无障碍自动检查：对 5 个页面运行本地 axe-core，输出 JSON 报告与文本摘要。
// 与 e2e/a11y.spec.ts 使用同一规则集（WCAG 2.1 A/AA），额外产出可直接引用的证据文件。
import { chromium } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 4311;
const BASE = `http://127.0.0.1:${PORT}`;
const AXE_PATH = path.join(root, 'node_modules', 'axe-core', 'axe.min.js');
const OUT_DIR = path.join(root, 'docs', 'checks');

const CASES = [
  { name: 'login', path: '/login', auth: false },
  { name: 'home', path: '/', auth: true },
  { name: 'settings', path: '/settings', auth: true },
  { name: 'search-results', path: '/search?q=%E4%BC%9A%E5%91%98', auth: true },
  { name: 'forbidden', path: '/403', auth: true },
];

const SESSION = JSON.stringify({
  token: 'tok-admin',
  user: { id: 'u-admin', name: '管理员 · 林青', role: 'admin', permissions: ['member:view', 'setting:manage', 'system:manage'] },
});

function log(line) {
  process.stdout.write(`${line}\n`);
}

async function waitForServer(url, timeoutMs = 90_000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      const response = await fetch(url);
      if (response.ok) return true;
    } catch {
      // 服务还没起来，继续等
    }
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  return false;
}

async function main() {
  if (!fs.existsSync(path.join(root, 'dist', 'index.html'))) {
    log('dist 不存在，请先执行 pnpm build');
    process.exit(2);
  }
  const server = spawn('pnpm', ['run', 'preview'], { cwd: root, shell: true, stdio: 'ignore' });
  const cleanup = () => {
    if (process.platform === 'win32') {
      spawn('taskkill', ['/pid', String(server.pid), '/t', '/f'], { stdio: 'ignore' });
    } else {
      server.kill('SIGTERM');
    }
  };
  process.on('exit', cleanup);

  const up = await waitForServer(BASE);
  if (!up) {
    log('预览服务启动超时');
    process.exit(2);
  }

  const browser = await chromium.launch();
  const report = { generatedAt: new Date().toISOString(), standard: 'WCAG 2.1 A/AA', engine: 'axe-core', pages: [] };
  let severeTotal = 0;

  for (const pageCase of CASES) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: 'zh-CN' });
    const page = await context.newPage();
    if (pageCase.auth) {
      await page.addInitScript((value) => window.localStorage.setItem('wb.session', value), SESSION);
    }
    await page.goto(`${BASE}${pageCase.path}`, { waitUntil: 'networkidle' });
    await page.waitForSelector('h1', { timeout: 15_000 });
    await page.addScriptTag({ path: AXE_PATH });
    const result = await page.evaluate(async () => {
      const axe = window.axe;
      const outcome = await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } });
      return {
        violations: outcome.violations.map((violation) => ({
          id: violation.id,
          impact: violation.impact,
          help: violation.help,
          nodes: violation.nodes.map((node) => node.target),
        })),
        passes: outcome.passes.length,
        incomplete: outcome.incomplete.length,
      };
    });
    const severe = result.violations.filter((violation) => violation.impact === 'serious' || violation.impact === 'critical');
    severeTotal += severe.length;
    report.pages.push({
      page: pageCase.name,
      url: pageCase.path,
      violations: result.violations,
      seriousOrCritical: severe.length,
      rulePasses: result.passes,
      incomplete: result.incomplete,
    });
    log(`${pageCase.name.padEnd(16)} rules_passed=${String(result.passes).padStart(3)}  violations=${result.violations.length}  serious/critical=${severe.length}`);
    await context.close();
  }

  await browser.close();
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(path.join(OUT_DIR, 'a11y-report.json'), JSON.stringify(report, null, 2));
  const lines = [
    `axe-core 无障碍检查（WCAG 2.1 A/AA） ${report.generatedAt}`,
    ...report.pages.map(
      (entry) => `${entry.page}: violations=${entry.violations.length} seriousOrCritical=${entry.seriousOrCritical} rules_passed=${entry.rulePasses}`,
    ),
    `TOTAL seriousOrCritical=${severeTotal}`,
    severeTotal === 0 ? 'RESULT: PASS' : 'RESULT: FAIL',
  ];
  fs.writeFileSync(path.join(OUT_DIR, 'a11y-summary.log'), `${lines.join('\n')}\n`);
  log(`TOTAL serious/critical=${severeTotal}`);
  log(severeTotal === 0 ? 'RESULT: PASS' : 'RESULT: FAIL');
  cleanup();
  process.exit(severeTotal === 0 ? 0 : 1);
}

main().catch((error) => {
  log(`a11y 检查失败：${error instanceof Error ? error.stack : String(error)}`);
  process.exit(1);
});
