export interface NavItem {
  id: string;
  path: string;
  labelKey:
    | 'navHome'
    | 'navMembers'
    | 'navResources'
    | 'navSettings'
    | 'navAdmin'
    | 'navDashboard';
  icon: 'home' | 'members' | 'resources' | 'settings' | 'admin' | 'dashboard';
  permission?: string;
  keywords: string[];
}

export const navItems: NavItem[] = [
  { id: 'home', path: '/', labelKey: 'navHome', icon: 'home', keywords: ['gztzy', 'home', 'shouye', '工作台首页'] },
  { id: 'dashboard', path: '/dashboard', labelKey: 'navDashboard', icon: 'dashboard', keywords: ['sjkb', 'dashboard', '看板'] },
  { id: 'members', path: '/members', labelKey: 'navMembers', icon: 'members', keywords: ['hygl', 'members', 'huiyuan', '会员管理'] },
  { id: 'resources', path: '/resources', labelKey: 'navResources', icon: 'resources', keywords: ['zydj', 'resources', '资源对接'] },
  { id: 'settings', path: '/settings', labelKey: 'navSettings', icon: 'settings', keywords: ['sz', 'settings', '设置'] },
  {
    id: 'admin',
    path: '/admin',
    labelKey: 'navAdmin',
    icon: 'admin',
    permission: 'system:manage',
    keywords: ['xtgl', 'admin', 'system', '系统管理'],
  },
];

export function matchCommands(query: string, labels: Record<string, string>): NavItem[] {
  const keyword = query.trim().toLowerCase();
  if (!keyword) return navItems;
  return navItems.filter((item) => {
    const label = labels[item.labelKey] ?? '';
    const haystack = [label, item.path, ...item.keywords].join(' ').toLowerCase();
    return haystack.includes(keyword);
  });
}
