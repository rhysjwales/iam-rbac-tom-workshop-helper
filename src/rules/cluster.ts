/**
 * RBAC and TOM Workshop Helper: turns a user access export into candidate roles, birthright entitlements,
 * common extras, outliers and a coverage measure. Pure functions, no I/O.
 */
import { normaliseHeader, readField, type ColumnMapping } from '../shell/columns';
import { normaliseKey } from '../shell/status';

export interface TomStep {
  id: string;
  label: string;
  result: string;
}

export const TOM_STEPS: TomStep[] = [
  { id: 'TOM-01', label: 'Group users into candidate roles by the chosen cluster key', result: 'Candidate role per department and job title' },
  { id: 'TOM-02', label: 'Birthright: entitlement held by at least the birthright threshold of the cluster', result: 'Proposed role membership' },
  { id: 'TOM-03', label: 'Common extra: held by 30% up to the birthright threshold', result: 'Flag for data-owner decision' },
  { id: 'TOM-04', label: 'Outlier: held by under the outlier threshold, or by one person in the cluster', result: 'Outlier spotlight list' },
  { id: 'TOM-05', label: 'Cluster smaller than the minimum size', result: "Marked 'too small to model', listed separately" },
  { id: 'TOM-06', label: "Same entitlement in every department's birthright", result: 'Proposed all-staff birthright role' },
  { id: 'TOM-07', label: 'Coverage: share of each user\'s access explained by proposed roles', result: 'Per-user and overall coverage percentage' },
];

export const COMMON_EXTRA_MIN = 0.3;

export const DEFAULT_TOM_SETTINGS = {
  clusterBy: 'departmentJobTitle' as ClusterBy,
  birthrightThreshold: 80,
  outlierThreshold: 10,
  minClusterSize: 3,
};

export type ClusterBy = 'departmentJobTitle' | 'department';

export interface TomSettings {
  clusterBy?: ClusterBy;
  birthrightThreshold?: number;
  outlierThreshold?: number;
  minClusterSize?: number;
}

export type Classification = 'Birthright' | 'Common extra' | 'Occasional' | 'Outlier';

export interface AccessUser {
  userId: string;
  department: string;
  jobTitle: string;
  location: string;
  employmentType: string;
  manager: string;
  dataOwner: string;
  entitlements: Set<string>;
}

export interface RoleEntitlement {
  role: string;
  department: string;
  jobTitle: string;
  entitlement: string;
  holders: number;
  clusterSize: number;
  share: number;
  classification: Classification;
  modelled: boolean;
}

export interface CandidateRole {
  role: string;
  department: string;
  jobTitle: string;
  users: number;
  tooSmall: boolean;
  birthright: string[];
  commonExtras: string[];
  occasional: string[];
  outliers: string[];
}

export interface OutlierRow {
  userId: string;
  department: string;
  jobTitle: string;
  role: string;
  entitlement: string;
  holders: number;
  clusterSize: number;
  share: number;
  reason: string;
}

export interface UserCoverage {
  userId: string;
  department: string;
  jobTitle: string;
  role: string;
  entitlements: number;
  explained: number;
  coverage: number;
}

export interface MatrixRow {
  entitlement: string;
  allStaff: boolean;
  shares: Record<string, { holders: number; share: number; classification: Classification } | null>;
}

export interface TomResult {
  format: 'long' | 'wide';
  settings: Required<TomSettings>;
  users: AccessUser[];
  roles: CandidateRole[];
  modelledRoles: CandidateRole[];
  smallRoles: CandidateRole[];
  roleEntitlements: RoleEntitlement[];
  allStaffBirthright: string[];
  outliers: OutlierRow[];
  coverage: UserCoverage[];
  matrix: { roles: string[]; rows: MatrixRow[] };
  departments: string[];
  kpis: {
    users: number;
    entitlements: number;
    assignments: number;
    candidateRoles: number;
    modelledRoles: number;
    smallRoles: number;
    birthrightEntitlements: number;
    commonExtras: number;
    outliers: number;
    allStaffBirthright: number;
    coverage: number;
  };
  steps: Record<string, number>;
}

const YES = /^(y|yes|x|1|true|granted)$/i;

/** Turns parsed rows (long or wide) into one record per user. */
export function toUsers(
  headers: string[],
  rows: Record<string, string>[],
  mapping: ColumnMapping,
): { users: AccessUser[]; format: 'long' | 'wide' } {
  const long = !!mapping.Entitlement;
  const attributeHeaders = new Set(
    Object.values(mapping)
      .filter((h) => h)
      .map((h) => h),
  );
  const wideColumns = long ? [] : headers.filter((h) => !attributeHeaders.has(h));
  const users = new Map<string, AccessUser>();
  for (const row of rows) {
    const userId = readField(row, mapping, 'UserId');
    if (!userId) continue;
    const key = normaliseKey(userId);
    let u = users.get(key);
    if (!u) {
      u = {
        userId,
        department: readField(row, mapping, 'Department') || 'Unknown',
        jobTitle: readField(row, mapping, 'JobTitle') || 'Unknown',
        location: readField(row, mapping, 'Location'),
        employmentType: readField(row, mapping, 'EmploymentType'),
        manager: readField(row, mapping, 'Manager'),
        dataOwner: readField(row, mapping, 'DataOwner'),
        entitlements: new Set(),
      };
      users.set(key, u);
    }
    if (long) {
      const e = readField(row, mapping, 'Entitlement');
      if (e) u.entitlements.add(e);
    } else {
      for (const col of wideColumns) {
        if (YES.test((row[col] ?? '').trim())) u.entitlements.add(col);
      }
    }
  }
  return { users: [...users.values()], format: long ? 'long' : 'wide' };
}

function pct(n: number): number {
  return Math.round(n * 1000) / 10;
}

function clampPct(n: number | undefined, fallback: number): number {
  return n !== undefined && Number.isFinite(n) && n > 0 && n <= 100 ? n : fallback;
}

export function analyseAccess(
  headers: string[],
  rows: Record<string, string>[],
  mapping: ColumnMapping,
  input: TomSettings = {},
): TomResult {
  const settings: Required<TomSettings> = {
    clusterBy: input.clusterBy ?? DEFAULT_TOM_SETTINGS.clusterBy,
    birthrightThreshold: clampPct(input.birthrightThreshold, DEFAULT_TOM_SETTINGS.birthrightThreshold),
    outlierThreshold: clampPct(input.outlierThreshold, DEFAULT_TOM_SETTINGS.outlierThreshold),
    minClusterSize:
      input.minClusterSize !== undefined && Number.isFinite(input.minClusterSize) && input.minClusterSize >= 1
        ? Math.floor(input.minClusterSize)
        : DEFAULT_TOM_SETTINGS.minClusterSize,
  };
  const { users, format } = toUsers(headers, rows, mapping);

  // TOM-01: candidate roles
  const clusters = new Map<string, AccessUser[]>();
  for (const u of users) {
    const key = settings.clusterBy === 'department' ? u.department : `${u.department} | ${u.jobTitle}`;
    if (!clusters.has(key)) clusters.set(key, []);
    clusters.get(key)!.push(u);
  }
  const roleOf = (u: AccessUser) => (settings.clusterBy === 'department' ? u.department : `${u.department} | ${u.jobTitle}`);

  const roles: CandidateRole[] = [];
  const roleEntitlements: RoleEntitlement[] = [];
  const outliers: OutlierRow[] = [];
  const birthrightByRole = new Map<string, Set<string>>();

  const sortedKeys = [...clusters.keys()].sort((a, b) => a.localeCompare(b, 'en-GB'));
  for (const key of sortedKeys) {
    const members = clusters.get(key)!;
    const size = members.length;
    const tooSmall = size < settings.minClusterSize;
    const counts = new Map<string, number>();
    for (const m of members) for (const e of m.entitlements) counts.set(e, (counts.get(e) ?? 0) + 1);
    const role: CandidateRole = {
      role: key,
      department: members[0].department,
      jobTitle: settings.clusterBy === 'department' ? 'All job titles' : members[0].jobTitle,
      users: size,
      tooSmall,
      birthright: [],
      commonExtras: [],
      occasional: [],
      outliers: [],
    };
    for (const e of [...counts.keys()].sort((a, b) => a.localeCompare(b, 'en-GB'))) {
      const holders = counts.get(e)!;
      const share = holders / size;
      let classification: Classification;
      // TOM-02, TOM-03, TOM-04
      if (share * 100 >= settings.birthrightThreshold) classification = 'Birthright';
      else if (holders === 1 || share * 100 < settings.outlierThreshold) classification = 'Outlier';
      else if (share >= COMMON_EXTRA_MIN) classification = 'Common extra';
      else classification = 'Occasional';
      roleEntitlements.push({
        role: key,
        department: role.department,
        jobTitle: role.jobTitle,
        entitlement: e,
        holders,
        clusterSize: size,
        share: pct(share),
        classification,
        modelled: !tooSmall,
      });
      if (classification === 'Birthright') role.birthright.push(e);
      else if (classification === 'Common extra') role.commonExtras.push(e);
      else if (classification === 'Occasional') role.occasional.push(e);
      else role.outliers.push(e);

      if (classification === 'Outlier' && !tooSmall) {
        for (const m of members) {
          if (!m.entitlements.has(e)) continue;
          outliers.push({
            userId: m.userId,
            department: m.department,
            jobTitle: m.jobTitle,
            role: key,
            entitlement: e,
            holders,
            clusterSize: size,
            share: pct(share),
            reason: holders === 1 ? 'Held by only one person in the candidate role' : `Held by ${pct(share)}% of the candidate role`,
          });
        }
      }
    }
    birthrightByRole.set(key, new Set(role.birthright));
    roles.push(role);
  }

  // TOM-06: entitlement in every department's birthright (department-level share across modelled departments)
  const departments = [...new Set(users.map((u) => u.department))].sort((a, b) => a.localeCompare(b, 'en-GB'));
  const deptBirthright = new Map<string, Set<string>>();
  for (const d of departments) {
    const members = users.filter((u) => u.department === d);
    const counts = new Map<string, number>();
    for (const m of members) for (const e of m.entitlements) counts.set(e, (counts.get(e) ?? 0) + 1);
    const set = new Set<string>();
    for (const [e, c] of counts) if ((c / members.length) * 100 >= settings.birthrightThreshold) set.add(e);
    deptBirthright.set(d, set);
  }
  const allEnts = [...new Set(users.flatMap((u) => [...u.entitlements]))].sort((a, b) => a.localeCompare(b, 'en-GB'));
  const allStaffBirthright =
    departments.length === 0 ? [] : allEnts.filter((e) => departments.every((d) => deptBirthright.get(d)!.has(e)));
  const allStaffSet = new Set(allStaffBirthright);

  // TOM-07: coverage
  const smallSet = new Set(roles.filter((r) => r.tooSmall).map((r) => r.role));
  const coverage: UserCoverage[] = [];
  let totalAssignments = 0;
  let totalExplained = 0;
  for (const u of [...users].sort((a, b) => a.userId.localeCompare(b.userId, 'en-GB', { numeric: true }))) {
    const role = roleOf(u);
    const roleBirthright = smallSet.has(role) ? new Set<string>() : birthrightByRole.get(role) ?? new Set<string>();
    let explained = 0;
    for (const e of u.entitlements) if (roleBirthright.has(e) || allStaffSet.has(e)) explained++;
    totalAssignments += u.entitlements.size;
    totalExplained += explained;
    coverage.push({
      userId: u.userId,
      department: u.department,
      jobTitle: u.jobTitle,
      role,
      entitlements: u.entitlements.size,
      explained,
      coverage: u.entitlements.size === 0 ? 100 : pct(explained / u.entitlements.size),
    });
  }

  outliers.sort(
    (a, b) => a.entitlement.localeCompare(b.entitlement, 'en-GB') || a.userId.localeCompare(b.userId, 'en-GB', { numeric: true }),
  );

  const modelledRoles = roles.filter((r) => !r.tooSmall);
  const smallRoles = roles.filter((r) => r.tooSmall);
  const modelledRE = roleEntitlements.filter((r) => r.modelled);
  const matrixRoles = modelledRoles.map((r) => r.role);
  const matrixRows: MatrixRow[] = allEnts.map((e) => {
    const shares: MatrixRow['shares'] = {};
    for (const r of matrixRoles) {
      const re = modelledRE.find((x) => x.role === r && x.entitlement === e);
      shares[r] = re ? { holders: re.holders, share: re.share, classification: re.classification } : null;
    }
    return { entitlement: e, allStaff: allStaffSet.has(e), shares };
  });

  const birthrightCount = modelledRE.filter((r) => r.classification === 'Birthright').length;
  const commonCount = modelledRE.filter((r) => r.classification === 'Common extra').length;

  return {
    format,
    settings,
    users,
    roles,
    modelledRoles,
    smallRoles,
    roleEntitlements,
    allStaffBirthright,
    outliers,
    coverage,
    matrix: { roles: matrixRoles, rows: matrixRows },
    departments,
    kpis: {
      users: users.length,
      entitlements: allEnts.length,
      assignments: totalAssignments,
      candidateRoles: roles.length,
      modelledRoles: modelledRoles.length,
      smallRoles: smallRoles.length,
      birthrightEntitlements: birthrightCount,
      commonExtras: commonCount,
      outliers: outliers.length,
      allStaffBirthright: allStaffBirthright.length,
      coverage: totalAssignments === 0 ? 0 : pct(totalExplained / totalAssignments),
    },
    steps: {
      'TOM-01': roles.length,
      'TOM-02': birthrightCount,
      'TOM-03': commonCount,
      'TOM-04': outliers.length,
      'TOM-05': smallRoles.length,
      'TOM-06': allStaffBirthright.length,
      'TOM-07': totalAssignments === 0 ? 0 : pct(totalExplained / totalAssignments),
    },
  };
}

export { normaliseHeader };
