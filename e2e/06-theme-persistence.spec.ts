import { expect, test } from '@playwright/test';
import { seedSession } from './helpers';

test.describe('场景 6：切换深色模式后刷新仍为深色', () => {
  test('切换后 html data-theme=dark，刷新后保持', async ({ page }) => {
    await seedSession(page, 'admin');
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

    await page.getByTestId('theme-toggle').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.evaluate(() => window.localStorage.getItem('wb.theme'))).resolves.toBe('dark');

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(page.getByTestId('nav-home')).toBeVisible();
  });
});
