import { expect, test } from '@playwright/test';
import { seedSession } from './helpers';

test.describe('场景 9：页面渲染错误时显示兜底界面', () => {
  test('成员页渲染异常时展示兜底界面并可重试', async ({ page }) => {
    await seedSession(page, 'admin');
    await page.goto('/members?fail=1');

    const fallback = page.getByTestId('error-fallback');
    await expect(fallback).toBeVisible();
    await expect(fallback).toHaveAttribute('role', 'alert');
    await expect(fallback.getByRole('heading', { level: 1 })).toHaveText('页面渲染出错');
    await expect(page.getByTestId('error-retry')).toBeVisible();

    // 重试会重新渲染同一路由，仍应回到兜底界面而不是白屏
    await page.getByTestId('error-retry').click();
    await expect(page.getByTestId('error-fallback')).toBeVisible();

    // 正常路由不受影响
    await page.getByTestId('nav-home').click();
    await expect(page.getByRole('heading', { level: 1, name: '工作台首页' })).toBeVisible();
    await expect(page.getByTestId('error-fallback')).toHaveCount(0);
  });
});
