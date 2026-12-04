import { Role } from '@/types/api';

export type Permission =
  | 'dashboard:view'
  | 'donations:view'
  | 'donations:manual'
  | 'compliance:view'
  | 'fulfillments:view'
  | 'fulfillments:bulk_assign'
  | 'cms:manage'
  | 'diagnostics:view'
  | 'security:view'
  | 'queues:view';

const MATRIX: Record<Role, Permission[]> = {
  SUPER_ADMIN: [
    'dashboard:view',
    'donations:view',
    'donations:manual',
    'compliance:view',
    'fulfillments:view',
    'fulfillments:bulk_assign',
    'cms:manage',
    'diagnostics:view',
    'security:view',
    'queues:view',
  ],
  FINANCE_COMPLIANCE: [
    'dashboard:view',
    'donations:view',
    'donations:manual',
    'compliance:view',
    'fulfillments:view',
    'diagnostics:view',
    'security:view',
  ],
  CAMPAIGN_MANAGER: [
    'dashboard:view',
    'donations:view',
    'fulfillments:view',
    'fulfillments:bulk_assign',
    'cms:manage',
    'diagnostics:view',
    'security:view',
  ],
  FIELD_COORDINATOR: [
    'dashboard:view',
    'fulfillments:view',
    'security:view',
  ],
  DONOR: [],
};

export function can(role: Role | undefined, permission: Permission): boolean {
  if (!role) return false;
  return MATRIX[role]?.includes(permission) ?? false;
}
