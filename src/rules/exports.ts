/** CSV and Markdown export builders for the RBAC and TOM Workshop Helper. */
import { toCsv } from '../shell/csvParser';
import { TOM_STEPS, type TomResult } from './cluster';

export function roleEntitlementMatrixCsv(r: TomResult): string {
  const headers = ['Entitlement', 'AllStaffBirthright', ...r.matrix.roles];
  return toCsv(
    headers,
    r.matrix.rows.map((row) => [
      row.entitlement,
      row.allStaff ? 'Yes' : 'No',
      ...r.matrix.roles.map((role) => {
        const s = row.shares[role];
        return s ? `${s.share}% (${s.classification})` : '';
      }),
    ]),
  );
}

export function proposedRolesCsv(r: TomResult): string {
  return toCsv(
    ['Role', 'Department', 'JobTitle', 'ClusterSize', 'Modelled', 'Entitlement', 'Holders', 'ShareOfCluster', 'Classification'],
    r.roleEntitlements.map((x) => [
      x.role,
      x.department,
      x.jobTitle,
      x.clusterSize,
      x.modelled ? 'Yes' : 'Too small to model',
      x.entitlement,
      x.holders,
      `${x.share}%`,
      x.classification,
    ]),
  );
}

export function outliersCsv(r: TomResult): string {
  return toCsv(
    ['UserId', 'Department', 'JobTitle', 'CandidateRole', 'Entitlement', 'Holders', 'ClusterSize', 'ShareOfCluster', 'Reason'],
    r.outliers.map((o) => [o.userId, o.department, o.jobTitle, o.role, o.entitlement, o.holders, o.clusterSize, `${o.share}%`, o.reason]),
  );
}

function md(v: string): string {
  return v.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
}

export interface TomDraftOptions {
  datasetLabel: string;
  sourceFile: string;
}

export function tomDraft(r: TomResult, opts: TomDraftOptions): string {
  const k = r.kpis;
  const s = r.settings;
  const L: string[] = [];
  L.push('# Draft access model (target operating model)', '');
  L.push(`Dataset: ${opts.datasetLabel}`, '');
  L.push(`Source file: ${opts.sourceFile} (${r.format} format)`, '');
  L.push(
    `Settings: cluster by ${s.clusterBy === 'department' ? 'department only' : 'department and job title'}, birthright threshold ${s.birthrightThreshold}%, outlier threshold under ${s.outlierThreshold}% or held by one person, minimum cluster size ${s.minClusterSize}.`,
    '',
  );
  L.push('This draft is a starting point for a workshop with data owners. Every proposed role and open decision needs their confirmation before it becomes policy.', '');

  L.push('## Summary', '');
  L.push('| Measure | Value |', '|---|---|');
  L.push(`| Users | ${k.users} |`);
  L.push(`| Distinct entitlements | ${k.entitlements} |`);
  L.push(`| Access assignments | ${k.assignments} |`);
  L.push(`| Candidate roles (TOM-01) | ${k.candidateRoles} |`);
  L.push(`| Modelled roles | ${k.modelledRoles} |`);
  L.push(`| Too small to model (TOM-05) | ${k.smallRoles} |`);
  L.push(`| Birthright role entitlements (TOM-02) | ${k.birthrightEntitlements} |`);
  L.push(`| Common extras for decision (TOM-03) | ${k.commonExtras} |`);
  L.push(`| Outlier assignments (TOM-04) | ${k.outliers} |`);
  L.push(`| All-staff birthright entitlements (TOM-06) | ${k.allStaffBirthright} |`);
  L.push(`| Overall coverage (TOM-07) | ${k.coverage}% |`, '');

  L.push('## Steps applied', '');
  L.push('| ID | Step or check | Result | Count |', '|---|---|---|---|');
  for (const t of TOM_STEPS) L.push(`| ${t.id} | ${md(t.label)} | ${md(t.result)} | ${t.id === 'TOM-07' ? `${r.steps[t.id]}%` : r.steps[t.id]} |`);
  L.push('');

  L.push('## Birthright rules', '');
  L.push(`- All-staff birthright: every employee receives ${r.allStaffBirthright.length ? r.allStaffBirthright.join(', ') : 'no shared entitlements found'}.`);
  L.push(`- Role birthright: a member of a candidate role receives every entitlement held by at least ${s.birthrightThreshold}% of that role.`);
  L.push(`- Common extras (30% up to ${s.birthrightThreshold}%) are not granted automatically. The data owner decides whether each becomes birthright, request-only or is removed.`);
  L.push(`- Access outside the proposed roles is requested individually, approved by the data owner and reviewed periodically.`, '');

  L.push('## Role catalogue', '');
  for (const role of r.modelledRoles) {
    L.push(`### ${role.role} (${role.users} users)`, '');
    L.push(`- Birthright: ${role.birthright.length ? role.birthright.join(', ') : 'None'}`);
    L.push(`- Common extras for decision: ${role.commonExtras.length ? role.commonExtras.join(', ') : 'None'}`);
    L.push(`- Occasional extras: ${role.occasional.length ? role.occasional.join(', ') : 'None'}`);
    L.push(`- Outliers: ${role.outliers.length ? role.outliers.join(', ') : 'None'}`, '');
  }

  L.push('## Too small to model (TOM-05)', '');
  if (r.smallRoles.length === 0) L.push('None.', '');
  else {
    L.push('| Candidate role | Users | Entitlements held |', '|---|---|---|');
    for (const role of r.smallRoles) {
      L.push(`| ${md(role.role)} | ${role.users} | ${md([...role.birthright, ...role.commonExtras, ...role.occasional, ...role.outliers].join(', '))} |`);
    }
    L.push('', 'These roles are listed for a manual decision, for example merging them into a wider role or keeping access request-only.', '');
  }

  L.push('## Outlier spotlight (TOM-04)', '');
  if (r.outliers.length === 0) L.push('None.', '');
  else {
    L.push('| User | Candidate role | Entitlement | Reason |', '|---|---|---|---|');
    for (const o of r.outliers) L.push(`| ${md(o.userId)} | ${md(o.role)} | ${md(o.entitlement)} | ${md(o.reason)} |`);
    L.push('');
  }

  L.push('## Open decisions for data owners', '');
  let n = 0;
  for (const role of r.modelledRoles) {
    for (const e of role.commonExtras) {
      n++;
      L.push(`${n}. ${role.role}: should ${e} become birthright, stay request-only, or be removed?`);
    }
  }
  for (const role of r.smallRoles) {
    n++;
    L.push(`${n}. ${role.role} has only ${role.users} ${role.users === 1 ? 'user' : 'users'}. Merge it into a wider role, or keep its access request-only?`);
  }
  if (r.outliers.length) {
    n++;
    L.push(`${n}. Review the ${r.outliers.length} outlier assignments. Confirm each is still needed, including any left over from an old department or role.`);
  }
  if (n === 0) L.push('No open decisions.', '');
  L.push('');

  L.push('## Coverage (TOM-07)', '');
  L.push(`Proposed roles explain ${k.coverage}% of all access assignments.`, '');
  L.push('| User | Candidate role | Entitlements | Explained by roles | Coverage |', '|---|---|---|---|---|');
  for (const c of r.coverage) L.push(`| ${md(c.userId)} | ${md(c.role)} | ${c.entitlements} | ${c.explained} | ${c.coverage}% |`);
  L.push('');

  L.push('## RACI for the access model', '');
  L.push('R (Responsible), A (Accountable), C (Consulted), I (Informed). Adjust names and assignments in the workshop.', '');
  L.push('| Activity | Data owner | Line manager | IAM | IT operations | Audit |', '|---|---|---|---|---|---|');
  L.push('| Role ownership | A | C | R | I | I |');
  L.push('| Access approval | A | R | C | I | I |');
  L.push('| Access review | A | R | C | I | C |');
  L.push('| Access removal | I | R | A | R | I |', '');
  L.push('| Data owner | Name | Signature | Date |', '|---|---|---|');
  for (const d of r.departments) L.push(`| ${md(d)} | | | |`);
  L.push('');
  L.push('---', '');
  L.push('Generated locally by the RBAC and TOM Workshop Helper demo. All processing happens in the browser and nothing is uploaded.', '');
  return L.join('\n');
}
