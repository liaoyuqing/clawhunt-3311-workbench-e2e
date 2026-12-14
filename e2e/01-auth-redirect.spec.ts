import { expect, test } from '@playwright/test';
import { loginWithForm } from './helpers';

test.describe('场景 1：未登录重定向到登录页，登录后回到 redirect 页面', () => {
  test('访问受保护页面后重定向、登录后回到原页面', async ({ page }) => {
    await page.goto('/settings');
    await expect(page).toHaveURL(/\/login\?redirect=%2Fsettings$/);
    await expect(page.getByRole('heading', { level: 1, name: '登录工作台' })).toBeVisible();

    await loginWithForm(page, 'admin');
    await expect(page).toHaveURL(/\/settings$/);
    await expect(page.getByRole('heading', { level: 1, name: '设置' })).toBeVisible();

    // 已登录后再访问登录页会被送回工作台首页
    await page.goto('/login');
    await expect(page).toHaveURL(/\/$/);
  });

  test('密码错误时停留在登录页并提示', async ({ page }) => {
    await page.goto('/login');
    await page.getByTestId('login-username').fill('admin');
    await page.getByTestId('login-password').fill('wrong-password');
    await page.getByTestId('login-submit').click();
    await expect(page.getByTestId('login-error')).toHaveText('账号或密码不正确');
    await expect(page).toHaveURL(/\/login$/);
  });
});
