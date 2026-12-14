import { expect, test } from '@playwright/test';
import { seedSession } from './helpers';

test.describe('场景 4：全局搜索下拉用键盘选中并跳转', () => {
  test('输入关键词后用方向键选中第二项并回车跳转搜索结果页', async ({ page }) => {
    await seedSession(page, 'admin');
    await page.goto('/');

    const input = page.getByTestId('global-search-input');
    await input.fill('会员');
    await expect(page.getByTestId('search-option-0')).toBeVisible();

    await input.press('ArrowDown');
    await expect(page.getByTestId('search-option-1')).toHaveAttribute('aria-selected', 'true');

    const optionText = (await page.getByTestId('search-option-1').innerText()).split('\n')[0]?.trim() ?? '';
    await input.press('Enter');

    await expect(page).toHaveURL(/\/search\?q=/);
    await expect(page).toHaveURL(new RegExp(`q=${encodeURIComponent('会员')}`));
    await expect(page.getByTestId('search-keyword')).toHaveText('会员');
    await expect(page.getByTestId('search-result-list')).toBeVisible();
    await expect(page.getByTestId('search-result-list')).toContainText(optionText);
  });
});
