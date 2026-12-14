import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';

export type Role = 'admin' | 'member';

export const DEMO_PASSWORD = 'demo1234';

const USERS = {
  admin: {
    id: 'u-admin',
    name: '管理员 · 林青',
    role: 'admin' as const,
    permissions: ['member:view', 'setting:manage', 'system:manage'],
  },
  member: {
    id: 'u-member',
    name: '运营 · 沈禾',
    role: 'member' as const,
    permissions: ['member:view', 'setting:manage'],
  },
};

export function tokenFor(role: Role): string {
  return role === 'admin' ? 'tok-admin' : 'tok-member';
}

/** 在页面脚本执行前写入登录态，避免每个用例都走一遍登录表单。 */
export async function seedSession(page: Page, role: Role = 'admin'): Promise<void> {
  const payload = JSON.stringify({ token: tokenFor(role), user: USERS[role] });
  await page.addInitScript((value: string) => {
    window.localStorage.setItem('wb.session', value);
  }, payload);
}

export async function loginWithForm(page: Page, role: Role = 'admin'): Promise<void> {
  await page.getByTestId('login-username').fill(role === 'admin' ? 'admin' : 'member');
  await page.getByTestId('login-password').fill(DEMO_PASSWORD);
  await page.getByTestId('login-submit').click();
}

export async function expectHome(page: Page): Promise<void> {
  await expect(page.getByRole('heading', { level: 1, name: '工作台首页' })).toBeVisible();
}

export function modKey(): string {
  return process.platform === 'darwin' ? 'Meta' : 'Control';
}
