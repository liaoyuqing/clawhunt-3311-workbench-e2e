import { http, HttpResponse, delay } from 'msw';
import { seedNotifications, searchCatalog, members } from './data';
import type { MemberRow, NotificationItem, User } from '../lib/types';

const TOKENS: Record<string, User> = {
  'tok-admin': {
    id: 'u-admin',
    name: '管理员 · 林青',
    role: 'admin',
    permissions: ['member:view', 'setting:manage', 'system:manage'],
  },
  'tok-member': {
    id: 'u-member',
    name: '运营 · 沈禾',
    role: 'member',
    permissions: ['member:view', 'setting:manage'],
  },
};

let notifications: NotificationItem[] = seedNotifications.map((item) => ({ ...item }));

function userFrom(request: Request): User | null {
  const header = request.headers.get('Authorization') ?? '';
  const token = header.replace(/^Bearer\s+/i, '');
  return TOKENS[token] ?? null;
}

function unauthorized() {
  return HttpResponse.json({ message: '未登录或登录已过期' }, { status: 401 });
}

export const handlers = [
  http.post('/api/v1/auth/login', async ({ request }) => {
    await delay(30);
    const body = (await request.json()) as { username?: string; password?: string };
    const username = (body.username ?? '').trim();
    if (body.password !== 'demo1234') {
      return HttpResponse.json({ message: '账号或密码不正确' }, { status: 401 });
    }
    if (username === 'admin') {
      return HttpResponse.json({ token: 'tok-admin', user: TOKENS['tok-admin'] });
    }
    if (username === 'member') {
      return HttpResponse.json({ token: 'tok-member', user: TOKENS['tok-member'] });
    }
    return HttpResponse.json({ message: '账号或密码不正确' }, { status: 401 });
  }),

  http.get('/api/v1/auth/me', async ({ request }) => {
    await delay(10);
    const user = userFrom(request);
    if (!user) return unauthorized();
    return HttpResponse.json({ user });
  }),

  http.post('/api/v1/auth/logout', async () => {
    await delay(10);
    return new HttpResponse(null, { status: 204 });
  }),

  http.get('/api/v1/notifications', async ({ request }) => {
    await delay(20);
    if (!userFrom(request)) return unauthorized();
    const unread = notifications.filter((item) => !item.read).length;
    return HttpResponse.json({ items: notifications, unread });
  }),

  http.post('/api/v1/notifications/:id/read', async ({ request, params }) => {
    await delay(20);
    if (!userFrom(request)) return unauthorized();
    notifications = notifications.map((item) => (item.id === params.id ? { ...item, read: true } : item));
    const unread = notifications.filter((item) => !item.read).length;
    return HttpResponse.json({ unread });
  }),

  http.get('/api/v1/search', async ({ request }) => {
    await delay(20);
    if (!userFrom(request)) return unauthorized();
    const url = new URL(request.url);
    const keyword = (url.searchParams.get('q') ?? '').trim().toLowerCase();
    if (!keyword) return HttpResponse.json({ items: [] as typeof searchCatalog });
    const items = searchCatalog.filter((hit) => {
      const haystack = `${hit.title} ${hit.description}`.toLowerCase();
      return haystack.includes(keyword);
    });
    return HttpResponse.json({ items: items.slice(0, 8) });
  }),

  http.get('/api/v1/members', async ({ request }) => {
    await delay(20);
    if (!userFrom(request)) return unauthorized();
    const url = new URL(request.url);
    const page = Number(url.searchParams.get('page') ?? '1');
    const pageSize = Number(url.searchParams.get('pageSize') ?? '10');
    const start = (page - 1) * pageSize;
    const rows: MemberRow[] = members.slice(start, start + pageSize);
    return HttpResponse.json({ items: rows, total: members.length, page, pageSize });
  }),
];
