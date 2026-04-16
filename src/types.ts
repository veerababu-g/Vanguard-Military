export type UserRole = 'ADMIN' | 'COMMANDER' | 'LOGISTICS';
export type AssetType = 'VEHICLE' | 'WEAPON' | 'AMMO';

export interface User {
  id: number;
  username: string;
  role: UserRole;
  base: string;
}

export interface Asset {
  id: number;
  name: string;
  type: AssetType;
  quantity: number;
  base: string;
}

export interface AuditLog {
  id: number;
  user_id: number;
  action: string;
  details: string;
  timestamp: string;
}

export interface DashboardStats {
  total: number;
  byBase: { base: string; total: number }[];
  byType: { type: AssetType; total: number }[];
  recentLogs: AuditLog[];
}
