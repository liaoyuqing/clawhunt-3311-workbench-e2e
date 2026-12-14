import type { MemberRow, NotificationItem, SearchHit } from '../lib/types';

export const members: MemberRow[] = [
  { id: 'm-01', name: '星屿智能装备', industry: '高端装备', joinedAt: '2026-03-12', status: 'active' },
  { id: 'm-02', name: '云栖数据服务', industry: '企业服务', joinedAt: '2026-04-02', status: 'active' },
  { id: 'm-03', name: '蓝湾新材料', industry: '新材料', joinedAt: '2026-04-18', status: 'pending' },
  { id: 'm-04', name: '青禾品牌管理', industry: '品牌营销', joinedAt: '2026-05-06', status: 'active' },
  { id: 'm-05', name: '北斗物流科技', industry: '智慧物流', joinedAt: '2026-05-21', status: 'active' },
  { id: 'm-06', name: '澄明医疗器械', industry: '医疗健康', joinedAt: '2026-06-03', status: 'active' },
  { id: 'm-07', name: '远山建筑设计', industry: '建筑设计', joinedAt: '2026-06-19', status: 'pending' },
  { id: 'm-08', name: '合序供应链', industry: '供应链', joinedAt: '2026-07-01', status: 'active' },
  { id: 'm-09', name: '灵犀教育科技', industry: '教育科技', joinedAt: '2026-07-15', status: 'active' },
  { id: 'm-10', name: '澜川新能源', industry: '新能源', joinedAt: '2026-08-09', status: 'active' },
  { id: 'm-11', name: '见山文化传播', industry: '文化传媒', joinedAt: '2026-08-23', status: 'active' },
  { id: 'm-12', name: '恒星精密制造', industry: '精密制造', joinedAt: '2026-09-05', status: 'active' },
];

export const seedNotifications: NotificationItem[] = [
  { id: 'n-101', title: '新的资源对接申请', body: '星屿智能装备提交了资源对接申请。', createdAt: '09:12', read: false },
  { id: 'n-102', title: '会员资料待复核', body: '蓝湾新材料的会员资料等待复核。', createdAt: '08:40', read: false },
  { id: 'n-103', title: '本周运营周报已生成', body: '工作台首页的运营周报可以查看。', createdAt: '昨天', read: false },
  { id: 'n-104', title: '系统维护通知', body: '周日 02:00 至 04:00 进行例行维护。', createdAt: '2026-12-10', read: true },
];

export const searchCatalog: SearchHit[] = [
  ...members.map((member) => ({
    id: `member:${member.id}`,
    title: member.name,
    kind: 'member' as const,
    description: `会员企业 · ${member.industry}`,
  })),
  { id: 'resource:r-01', title: '园区联合招商资源', kind: 'resource', description: '资源对接 · 招商' },
  { id: 'resource:r-02', title: '产业基金对接通道', kind: 'resource', description: '资源对接 · 资本' },
  { id: 'resource:r-03', title: '海外市场拓展资源包', kind: 'resource', description: '资源对接 · 出海' },
  { id: 'page:settings', title: '设置', kind: 'page', description: '页面 · 外观与语言' },
  { id: 'page:members', title: '会员管理', kind: 'page', description: '页面 · 会员企业列表' },
];
