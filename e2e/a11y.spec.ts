import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';
import { seedSession } from './helpers';

const SEVERE = new Set(['serious', 'critical']);

interface PageCase {
  name: string;
  path: string;
  auth: boolean;
  heading: string;
}

const cases: PageCase[] = [
  { name: 'login', path: '/login', auth: false, heading: '登录工作台' },
  { name: 'home', path: '/', auth: true, heading: '工作台首页' },
  { name: 'settings', path: '/settings', auth: true, heading: '设置' },
  { name: 'search-results', path: '/search?q=%E4%BC%9A%E5%91%98', auth: true, heading: '搜索结果' },
  { name: 'forbidden', path: '/403', auth: true, heading: '没有访问权限' },
];

const outputDir = path.join(process.cwd(), 'docs', 'checks', 'axe');

test.describe('无障碍：axe-core 检查 5 个页面', () => {
  for (const pageCase of cases) {
    test(`${pageCase.name} 页面无 serious/critical 级问题`, async ({ page }) => {
      if (pageCase.auth) await seedSession(page, 'admin');
      await page.goto(pageCase.path);
      await expect(page.getByRole('heading', { level: 1 })).toContainText(pageCase.heading);
      await page.waitForLoadState('networkidle');

      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();

      fs.mkdirSync(outputDir, { recursive: true });
      fs.writeFileSync(
        path.join(outputDir, `${pageCase.name}.json`),
        JSON.stringify(
          {
            page: pageCase.name,
            url: pageCase.path,
            engine: 'axe-core',
            standard: 'WCAG 2.1 A/AA',
            violations: results.violations.map((violation) => ({
              id: violation.id,
              impact: violation.impact,
              help: violation.help,
              nodes: violation.nodes.map((node) => node.target),
            })),
            seriousOrCritical: results.violations.filter((violation) => SEVERE.has(violation.impact ?? '')).length,
          },
          null,
          2,
        ),
      );

      const severe = results.violations.filter((violation) => SEVERE.has(violation.impact ?? ''));
      expect(
        severe.map((violation) => `${violation.id} (${violation.impact}) ${violation.nodes[0]?.target?.join(' ')}`),
      ).toEqual([]);
    });
  }
});
test.describe('无障碍：守护用例（证明 axe 检查确实会变红）', () => {
  test('注入无 alt 图片后必须检测到 critical 级违规', async ({ page }) => {
    await seedSession(page, 'admin');
    await page.goto('/');
    await expect(page.getByTestId('nav-home')).toBeVisible();
    await page.waitForLoadState('networkidle');

    const clean = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    expect(clean.violations.filter((violation) => SEVERE.has(violation.impact ?? '')).map((violation) => violation.id)).toEqual([]);

    await page.evaluate(() => {
      const img = document.createElement('img');
      img.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
      img.setAttribute('data-testid', 'guard-img');
      document.body.appendChild(img);
    });

    const guarded = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    const imageAlt = guarded.violations.find((violation) => violation.id === 'image-alt');
    expect(imageAlt, 'axe 未检测到 image-alt，说明检查链路失效').toBeTruthy();
    expect(SEVERE.has(imageAlt?.impact ?? '')).toBe(true);

    fs.mkdirSync(outputDir, { recursive: true });
    fs.writeFileSync(
      path.join(outputDir, 'guard-injected-img.json'),
      JSON.stringify(
        {
          page: 'home (注入无 alt 图片)',
          engine: 'axe-core',
          standard: 'WCAG 2.1 A/AA',
          violations: guarded.violations.map((violation) => ({
            id: violation.id,
            impact: violation.impact,
            help: violation.help,
            nodes: violation.nodes.map((node) => node.target),
          })),
        },
        null,
        2,
      ),
    );
  });
});