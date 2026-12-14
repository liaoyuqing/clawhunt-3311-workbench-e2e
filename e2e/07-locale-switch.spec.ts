import { expect, test } from '@playwright/test';
import { seedSession } from './helpers';

test.describe('场景 7：切换英文后菜单与分页文案变为英文', () => {
  test('点击语言切换后菜单与分页文案变英文，刷新后保持', async ({ page }) => {
    await seedSession(page, 'admin');
    await page.goto('/');

    await expect(page.getByTestId('nav-members')).toContainText('会员管理');
    await expect(page.getByTestId('pagination-total')).toHaveText('共 12 条');

    await page.getByTestId('locale-toggle').click();

    await expect(page.getByTestId('nav-members')).toContainText('Members');
    await expect(page.getByTestId('nav-home')).toContainText('Workbench Home');
    await expect(page.getByTestId('pagination-total')).toHaveText('12 items in total');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');

    await page.reload();
    await expect(page.getByTestId('nav-members')).toContainText('Members');
    await expect(page.getByTestId('pagination-total')).toHaveText('12 items in total');
  });
});
