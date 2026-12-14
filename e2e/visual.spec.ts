import { expect, test } from '@playwright/test';
import { seedSession } from './helpers';

test.describe('视觉快照：1440 px 主布局', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', '视觉基线在 Chromium 上维护，避免跨引擎像素差异干扰阈值');

  test('主布局截图与基线差异不超过 0.2%', async ({ page }) => {
    await seedSession(page, 'admin');
    await page.goto('/');
    await expect(page.getByTestId('nav-home')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1, name: '工作台首页' })).toBeVisible();
    await page.waitForLoadState('networkidle');

    await expect(page).toHaveScreenshot('home-1440.png', {
      maxDiffPixelRatio: 0.002,
      animations: 'disabled',
      caret: 'hide',
    });
  });
});
