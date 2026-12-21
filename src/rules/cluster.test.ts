import longCsv from '../data/user-access-export.csv?raw';
import wideCsv from '../data/user-access-export-wide.csv?raw';
import { describe, expect, it } from 'vitest';
import { autoMapColumns } from '../shell/columns';
import { parseCsv } from '../shell/csvParser';
import { ACCESS_COLUMNS } from '../data/columns';
import { analyseAccess, type TomSettings } from './cluster';
import { outliersCsv, proposedRolesCsv, roleEntitlementMatrixCsv, tomDraft } from './exports';

function run(text: string, settings: TomSettings = {}) {
  const p = parseCsv(text);
  return analyseAccess(p.headers, p.rows, autoMapColumns(p.headers, ACCESS_COLUMNS), settings);
}

describe('RBAC and TOM demo data (Taff Valley Services)', () => {
  const r = run(longCsv);

  it('loads 60 users, 6 departments and 14 job titles', () => {
    expect(r.kpis.users).toBe(60);
    expect(r.departments).toHaveLength(6);
    expect(new Set(r.users.map((u) => `${u.department}|${u.jobTitle}`)).size).toBe(14);
    expect(r.format).toBe('long');
  });

  it('TOM-01 groups users into 14 candidate roles by department and job title', () => {
    expect(r.steps['TOM-01']).toBe(14);
    expect(r.roles.map((x) => x.role)).toContain('Finance | Finance Analyst');
  });

  it('TOM-02 proposes 56 birthright role entitlements', () => {
    expect(r.steps['TOM-02']).toBe(56);
    const analyst = r.roles.find((x) => x.role === 'Finance | Finance Analyst')!;
    expect(analyst.birthright).toEqual([
      'TVS-AllStaff-Email',
      'TVS-AllStaff-Intranet',
      'TVS-Finance-Ledger-Read',
      'TVS-Finance-Reports',
      'TVS-Finance-Shared',
    ]);
  });

  it('TOM-03 flags 5 common extras for data-owner decision', () => {
    expect(r.steps['TOM-03']).toBe(5);
  });

  it('TOM-04 spotlights 8 outlier assignments, including a leftover from an old department', () => {
    expect(r.steps['TOM-04']).toBe(8);
    const leftover = r.outliers.find((o) => o.userId === 'TVU032')!;
    expect(leftover.entitlement).toBe('TVS-Finance-Ledger-Post');
    expect(leftover.role).toBe('Customer Services | Customer Adviser');
  });

  it('TOM-05 marks 3 clusters as too small to model', () => {
    expect(r.steps['TOM-05']).toBe(3);
    expect(r.smallRoles.map((x) => x.role)).toEqual([
      'Finance | Treasury Analyst',
      'Human Resources | HR Manager',
      'Payroll | Payroll Manager',
    ]);
  });

  it("TOM-06 proposes 2 all-staff birthright entitlements", () => {
    expect(r.steps['TOM-06']).toBe(2);
    expect(r.allStaffBirthright).toEqual(['TVS-AllStaff-Email', 'TVS-AllStaff-Intranet']);
  });

  it('TOM-07 reports 87.5% overall coverage', () => {
    expect(r.steps['TOM-07']).toBe(87.5);
    expect(r.coverage).toHaveLength(60);
  });

  it('gives the same result for the wide format demo file', () => {
    const w = run(wideCsv);
    expect(w.format).toBe('wide');
    expect(w.kpis).toEqual(r.kpis);
  });

  it('clusters by department only when chosen', () => {
    const d = run(longCsv, { clusterBy: 'department' });
    expect(d.steps['TOM-01']).toBe(6);
    expect(d.steps['TOM-05']).toBe(0);
    expect(d.kpis.coverage).toBe(78);
  });

  it('builds the matrix, proposed roles, outliers and TOM draft', () => {
    expect(roleEntitlementMatrixCsv(r).split('\r\n')[0]).toContain('Entitlement,AllStaffBirthright,Customer Services | Customer Adviser');
    expect(proposedRolesCsv(r).split('\r\n')[0]).toBe(
      'Role,Department,JobTitle,ClusterSize,Modelled,Entitlement,Holders,ShareOfCluster,Classification',
    );
    expect(outliersCsv(r).trim().split('\r\n')).toHaveLength(9);
    const draft = tomDraft(r, { datasetLabel: 'Taff Valley Services user access export (fictional)', sourceFile: 'user-access-export.csv' });
    expect(draft).toContain('## Role catalogue');
    expect(draft).toContain('## Open decisions for data owners');
    expect(draft).toContain('## RACI for the access model');
    expect(draft).toContain('| Access removal | I | R | A | R | I |');
  });
});

describe('RBAC edge cases', () => {
  const headers = ['UserId', 'Department', 'JobTitle', 'Entitlement'];
  const mapping = autoMapColumns(headers, ACCESS_COLUMNS);
  const rows = [
    ['U1', 'Ops', 'Driver', 'A'],
    ['U2', 'Ops', 'Driver', 'A'],
    ['U3', 'Ops', 'Driver', 'A'],
    ['U3', 'Ops', 'Driver', 'B'],
    ['U1', 'Ops', 'Driver', 'A'],
  ].map(([UserId, Department, JobTitle, Entitlement]) => ({ UserId, Department, JobTitle, Entitlement }));

  it('counts each user once per entitlement, ignoring duplicate rows', () => {
    const r = analyseAccess(headers, rows, mapping);
    expect(r.kpis.users).toBe(3);
    expect(r.kpis.assignments).toBe(4);
    const b = r.roleEntitlements.find((x) => x.entitlement === 'B')!;
    expect(b.holders).toBe(1);
    expect(b.classification).toBe('Outlier');
  });

  it('treats a cluster below the minimum size as too small and leaves its outliers out of the spotlight', () => {
    const r = analyseAccess(headers, rows, mapping, { minClusterSize: 4 });
    expect(r.kpis.smallRoles).toBe(1);
    expect(r.outliers).toHaveLength(0);
  });
});
