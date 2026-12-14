import { expect, test } from '@playwright/test';
import { seedSession } from './helpers';

test.describe('场景 8：375 px 宽度下导航变为抽屉并可打开', () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test('窄屏隐藏侧边栏，汉堡按钮打开抽屉并可跳转', async ({ page }) => {
    await seedSession(page, 'admin');
    await page.goto('/');
    await expect(page.getByTestId('menu-toggle')).toBeVisible();

    await expect(page.locator('.app-sider')).toBeHidden();
    await expect(page.getByTestId('menu-toggle')).toBeVisible();

    await page.getByTestId('menu-toggle').click();
    await expect(page.getByTestId('nav-drawer')).toBeVisible();
    await expect(page.getByTestId('nav-drawer')).toContainText('会员管理');

    await page.getByTestId('nav-drawer').getByTestId('nav-members').click();
    await expect(page).toHaveURL(/\/members$/);
    await expect(page.getByTestId('nav-drawer')).toHaveCount(0);
  });
});
