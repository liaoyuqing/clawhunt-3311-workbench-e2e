import { expect, test } from '@playwright/test';
import { modKey, seedSession } from './helpers';

test.describe('场景 3：⌘K 打开命令面板，拼音首字母搜索并跳转', () => {
  test('Ctrl/Cmd+K 打开面板，输入 hygl 回车跳转会员管理', async ({ page }) => {
    await seedSession(page, 'admin');
    await page.goto('/');
    await expect(page.getByTestId('nav-home')).toBeVisible();

    await page.keyboard.press(`${modKey()}+k`);
    await expect(page.getByTestId('command-palette')).toBeVisible();
    await expect(page.getByTestId('command-input')).toBeFocused();

    await page.getByTestId('command-input').fill('hygl');
    await expect(page.getByTestId('command-item-members')).toBeVisible();
    await expect(page.getByTestId('command-item-members')).toContainText('会员管理');

    await page.getByTestId('command-input').press('Enter');
    await expect(page).toHaveURL(/\/members$/);
    await expect(page.getByTestId('command-palette')).toHaveCount(0);
  });

  test('Esc 关闭面板，无匹配时显示空态', async ({ page }) => {
    await seedSession(page, 'admin');
    await page.goto('/');
    await expect(page.getByTestId('nav-home')).toBeVisible();
    await page.keyboard.press(`${modKey()}+k`);
    await page.getByTestId('command-input').fill('zzzz');
    await expect(page.getByText('没有匹配的命令')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('command-palette')).toHaveCount(0);
  });
});
