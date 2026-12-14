export type Role = 'admin' | 'member';

export interface User {
  id: string;
  name: string;
  role: Role;
  permissions: string[];
}

export interface Session {
  token: string;
  user: User;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
}

export interface SearchHit {
  id: string;
  title: string;
  kind: 'member' | 'resource' | 'page';
  description: string;
}

export interface MemberRow {
  id: string;
  name: string;
  industry: string;
  joinedAt: string;
  status: 'active' | 'pending';
}
