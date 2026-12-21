import type { ColumnDef } from '../shell/columns';

/** Columns for the long format. Wide format files have one column per entitlement instead of Entitlement. */
export const ACCESS_COLUMNS: ColumnDef[] = [
  { key: 'UserId', label: 'UserId', required: true, aliases: ['user id', 'user', 'employee id', 'username', 'sam account name', 'identity'] },
  { key: 'Department', label: 'Department', required: true, aliases: ['dept', 'division', 'business unit', 'team'] },
  { key: 'JobTitle', label: 'JobTitle', required: true, aliases: ['job title', 'title', 'role', 'position', 'job role'] },
  { key: 'Entitlement', label: 'Entitlement', required: false, aliases: ['entitlement name', 'group', 'group name', 'access', 'permission'], hint: 'Leave unmapped for wide files with one column per entitlement.' },
  { key: 'Location', label: 'Location', required: false, aliases: ['office', 'site'] },
  { key: 'EmploymentType', label: 'EmploymentType', required: false, aliases: ['employment type', 'worker type', 'contract type'] },
  { key: 'Manager', label: 'Manager', required: false, aliases: ['manager name', 'line manager'] },
  { key: 'DataOwner', label: 'DataOwner', required: false, aliases: ['data owner', 'owner'] },
];
