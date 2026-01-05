import { Role } from '../types/user.types';

export type Permission =
  | 'users:read'
  | 'users:write'
  | 'users:delete'
  | 'sectors:read'
  | 'sectors:write'
  | 'sectors:delete'
  | 'machines:read'
  | 'machines:write'
  | 'machines:delete'
  | 'sensors:read'
  | 'sensors:write'
  | 'sensors:delete'
  | 'alarms:read'
  | 'alarms:acknowledge'
  | 'tasks:read'
  | 'tasks:write'
  | 'tasks:update-status'
  | 'tasks:delete'
  | 'dashboard:read'
  | 'dashboard:write'
  | 'mqtt:read'
  | 'mqtt:configure';

export const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  [Role.ADMIN]: [
    'users:read',
    'users:write',
    'users:delete',
    'sectors:read',
    'sectors:write',
    'sectors:delete',
    'machines:read',
    'machines:write',
    'machines:delete',
    'sensors:read',
    'sensors:write',
    'sensors:delete',
    'alarms:read',
    'alarms:acknowledge',
    'tasks:read',
    'tasks:write',
    'tasks:update-status',
    'tasks:delete',
    'dashboard:read',
    'dashboard:write',
    'mqtt:read',
    'mqtt:configure',
  ],
  [Role.SUPERVISOR]: [
    'sectors:read',
    'sectors:write',
    'sectors:delete',
    'machines:read',
    'machines:write',
    'machines:delete',
    'sensors:read',
    'sensors:write',
    'sensors:delete',
    'alarms:read',
    'alarms:acknowledge',
    'tasks:read',
    'tasks:write',
    'tasks:update-status',
    'tasks:delete',
    'dashboard:read',
    'dashboard:write',
    'mqtt:read',
    'mqtt:configure',
  ],
  [Role.TECHNICIAN]: [
    'sectors:read',
    'machines:read',
    'sensors:read',
    'alarms:read',
    'tasks:read',
    'tasks:update-status',
    'dashboard:read',
    'dashboard:write',
    'mqtt:read',
  ],
};

export function hasPermission(role: Role, permission: Permission): boolean {
  return ROLE_PERMISSIONS[role]?.includes(permission) ?? false;
}

export function hasAnyPermission(role: Role, permissions: Permission[]): boolean {
  return permissions.some((p) => hasPermission(role, p));
}

export function hasAllPermissions(role: Role, permissions: Permission[]): boolean {
  return permissions.every((p) => hasPermission(role, p));
}
