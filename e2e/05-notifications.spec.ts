import { expect, test } from '@playwright/test';
import { seedSession } from './helpers';

test.describe('场景 5：通知抽屉标记已读后角标减少', () => {
  test('角标从 3 减到 2，抽屉内该条变为已读', async ({ page }) => {
    await seedSession(page, 'admin');
    await page.goto('/');

    const badge = page.getByTestId('notification-badge');
    await expect(badge).toHaveText('3');

    await page.getByTestId('notification-bell').click();
    await expect(page.getByTestId('notification-drawer')).toBeVisible();

    await page.getByTestId('mark-read-n-101').click();
    await expect(badge).toHaveText('2');
    await expect(page.getByTestId('mark-read-n-101')).toHaveCount(0);
    await expect(page.getByTestId('notification-drawer')).toContainText('新的资源对接申请');
  });
});
