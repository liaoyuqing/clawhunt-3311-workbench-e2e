import { expect, test } from '@playwright/test';
import { seedSession } from './helpers';

test.describe('场景 10：同一上下文两个页面，一个退出后另一个回到登录页', () => {
  test('页面 A 退出后页面 B 回到登录页并携带 redirect', async ({ context, page }) => {
    await seedSession(page, 'admin');
    await page.goto('/');
    await expect(page.getByTestId('nav-home')).toBeVisible();

    const second = await context.newPage();
    await second.goto('/settings');
    await expect(second.getByRole('heading', { level: 1, name: '设置' })).toBeVisible();

    await page.getByTestId('logout-button').click();
    await expect(page).toHaveURL(/\/login$/);

    await expect(second).toHaveURL(/\/login\?redirect=%2Fsettings$/);
    await expect(second.getByRole('heading', { level: 1, name: '登录工作台' })).toBeVisible();
    await second.close();
  });
});
