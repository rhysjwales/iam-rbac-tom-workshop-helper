// Regenerates samples/input and samples/output from the committed demo data.
// Usage: npm run samples
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createServer } from 'vite';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
execFileSync(process.execPath, [join(root, 'scripts/generate-demo-data.mjs')], { stdio: 'inherit' });

const server = await createServer({ root, server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
try {
  const { parseCsv } = await server.ssrLoadModule('/src/shell/csvParser.ts');
  const { autoMapColumns } = await server.ssrLoadModule('/src/shell/columns.ts');
  const { ACCESS_COLUMNS } = await server.ssrLoadModule('/src/data/columns.ts');
  const { analyseAccess } = await server.ssrLoadModule('/src/rules/cluster.ts');
  const ex = await server.ssrLoadModule('/src/rules/exports.ts');

  const p = parseCsv(readFileSync(join(root, 'samples/input/user-access-export.csv'), 'utf8'));
  const result = analyseAccess(p.headers, p.rows, autoMapColumns(p.headers, ACCESS_COLUMNS));
  const out = join(root, 'samples/output');
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, 'role-entitlement-matrix.csv'), ex.roleEntitlementMatrixCsv(result));
  writeFileSync(join(out, 'proposed-roles.csv'), ex.proposedRolesCsv(result));
  writeFileSync(join(out, 'outliers.csv'), ex.outliersCsv(result));
  writeFileSync(
    join(out, 'tom-draft.md'),
    ex.tomDraft(result, { datasetLabel: 'Taff Valley Services user access export (fictional)', sourceFile: 'user-access-export.csv' }),
  );
  console.log('KPIs:', result.kpis);
} finally {
  await server.close();
}
