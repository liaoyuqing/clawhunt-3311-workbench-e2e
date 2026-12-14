import { expect, test } from '@playwright/test';
import { seedSession } from './helpers';

test.describe('场景 2：无权限菜单不可见，直接访问进入 /403', () => {
  test('普通会员看不到系统管理菜单，直接访问被拦到 403', async ({ page }) => {
    await seedSession(page, 'member');
    await page.goto('/');
    await expect(page.getByTestId('nav-home')).toBeVisible();
    await expect(page.getByTestId('nav-admin')).toHaveCount(0);

    await page.goto('/admin');
    await expect(page).toHaveURL(/\/403$/);
    await expect(page.getByRole('heading', { level: 1, name: '没有访问权限' })).toBeVisible();
    await expect(page.getByTestId('forbidden-page')).toBeVisible();
  });

  test('管理员可以看到系统管理菜单并进入', async ({ page }) => {
    await seedSession(page, 'admin');
    await page.goto('/');
    await page.getByTestId('nav-admin').click();
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByRole('heading', { level: 1, name: '系统管理' })).toBeVisible();
  });
});
