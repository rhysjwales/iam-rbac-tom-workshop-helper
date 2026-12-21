import { useMemo, useState } from 'react';
import { AppShell } from './shell/AppShell';
import { ColumnMapper } from './shell/ColumnMapper';
import { Dropzone } from './shell/Dropzone';
import { ExportBar } from './shell/ExportBar';
import { KpiCards, type Kpi } from './shell/KpiCards';
import { useFileSlot } from './shell/useFileSlot';
import { RoleMatrix } from './components/RoleMatrix';
import { ACCESS_COLUMNS } from './data/columns';
import { DEMO_FILES, DEMO_LABEL } from './data/demo';
import { outliersCsv, proposedRolesCsv, roleEntitlementMatrixCsv, tomDraft } from './rules/exports';
import { DEFAULT_TOM_SETTINGS, TOM_STEPS, analyseAccess, type ClusterBy } from './rules/cluster';

const TOOL_NAME = 'RBAC and TOM Workshop Helper';

export function App() {
  const access = useFileSlot(ACCESS_COLUMNS);
  const [ran, setRan] = useState(false);
  const [clusterBy, setClusterBy] = useState<ClusterBy>(DEFAULT_TOM_SETTINGS.clusterBy);
  const [birthright, setBirthright] = useState(String(DEFAULT_TOM_SETTINGS.birthrightThreshold));
  const [outlier, setOutlier] = useState(String(DEFAULT_TOM_SETTINGS.outlierThreshold));
  const [minSize, setMinSize] = useState(String(DEFAULT_TOM_SETTINGS.minClusterSize));

  const resetSettings = () => {
    setClusterBy(DEFAULT_TOM_SETTINGS.clusterBy);
    setBirthright(String(DEFAULT_TOM_SETTINGS.birthrightThreshold));
    setOutlier(String(DEFAULT_TOM_SETTINGS.outlierThreshold));
    setMinSize(String(DEFAULT_TOM_SETTINGS.minClusterSize));
  };

  const loadDemo = (which: 'long' | 'wide') => {
    access.loadText(DEMO_FILES[which].fileName, DEMO_FILES[which].text, true);
    resetSettings();
    setRan(true);
  };

  const reset = () => {
    access.clear();
    resetSettings();
    setRan(false);
  };

  const num = (text: string, fallback: number) => {
    const n = Number.parseFloat(text);
    return Number.isFinite(n) ? n : fallback;
  };

  const result = useMemo(() => {
    if (!ran || !access.ready || !access.parsed) return null;
    return analyseAccess(access.parsed.headers, access.parsed.rows, access.mapping, {
      clusterBy,
      birthrightThreshold: num(birthright, DEFAULT_TOM_SETTINGS.birthrightThreshold),
      outlierThreshold: num(outlier, DEFAULT_TOM_SETTINGS.outlierThreshold),
      minClusterSize: num(minSize, DEFAULT_TOM_SETTINGS.minClusterSize),
    });
  }, [ran, access.ready, access.parsed, access.mapping, clusterBy, birthright, outlier, minSize]);

  const datasetLabel = access.isDemo ? DEMO_LABEL : 'Uploaded user access export (processed locally)';
  const draftOptions = { datasetLabel, sourceFile: access.fileName ?? '' };

  const k: Kpi[] = result
    ? [
        { label: 'Candidate roles', value: result.kpis.candidateRoles, hint: `${result.kpis.modelledRoles} modelled, ${result.kpis.smallRoles} too small`, tone: 'info' },
        { label: 'Birthright entitlements', value: result.kpis.birthrightEntitlements, hint: 'Role and entitlement pairs', tone: 'ok' },
        { label: 'Outliers', value: result.kpis.outliers, hint: 'Assignments to review', tone: 'danger' },
        { label: 'Coverage', value: `${result.kpis.coverage}%`, hint: 'Access explained by proposed roles', tone: 'info' },
        { label: 'Common extras', value: result.kpis.commonExtras, hint: 'For data-owner decision', tone: 'warn' },
        { label: 'All-staff birthright', value: result.kpis.allStaffBirthright, hint: result.allStaffBirthright.join(', ') || 'None', tone: 'ok' },
        { label: 'Users', value: result.kpis.users, tone: 'neutral' },
        { label: 'Entitlements', value: result.kpis.entitlements, tone: 'neutral' },
      ]
    : [];

  return (
    <AppShell toolName={TOOL_NAME}>
      <div className="tool-intro">
        <p className="kicker">IAM demo tool</p>
        <h1>RBAC &amp; TOM Workshop Helper</h1>
        <p className="lead">
          Turn a raw user access export into candidate roles, draft birthright entitlements, common extras for decision and
          an outlier list, ready for an access-model workshop with data owners. A practical demo of role discovery for RBAC
          and target operating model (TOM) work. Your files are read in this browser tab only.
        </p>
        <div className="button-row">
          <button type="button" className="btn btn-primary" onClick={() => loadDemo('long')} aria-pressed={access.isDemo}>
            Load Taff Valley Services demo data
          </button>
          <button type="button" className="btn btn-secondary" onClick={() => loadDemo('wide')}>
            Load demo data (wide format)
          </button>
          <button type="button" className="btn btn-danger" onClick={reset} disabled={!access.fileName}>
            Clear all
          </button>
        </div>
      </div>

      <section className="section" aria-labelledby="inputs-heading">
        <h2 id="inputs-heading">1. Add your access export</h2>
        <p className="muted">
          Long format has one row per user and entitlement. Wide format has one row per user and one column per entitlement,
          marked Y. Wide files are detected automatically when no Entitlement column is mapped.
        </p>
        <div className="slot-grid">
          <div className="stack">
            <Dropzone
              title="User access export"
              description="Long or wide format."
              required
              fileName={access.fileName}
              rowCount={access.parsed ? access.parsed.rows.length : null}
              error={access.error}
              onFile={(f) => void access.loadFile(f)}
              onClear={access.clear}
            />
            {access.parsed ? (
              <ColumnMapper
                slotTitle="User access export"
                headers={access.parsed.headers}
                columns={ACCESS_COLUMNS}
                mapping={access.mapping}
                onChange={access.setMapping}
              />
            ) : null}
          </div>
        </div>

        <div className="field-grid" style={{ marginTop: 20 }}>
          <div className="field">
            <label className="field-label" htmlFor="cluster-by">
              Cluster by
            </label>
            <select id="cluster-by" value={clusterBy} onChange={(e) => setClusterBy(e.target.value as ClusterBy)}>
              <option value="departmentJobTitle">Department and job title</option>
              <option value="department">Department only</option>
            </select>
          </div>
          <div className="field">
            <label className="field-label" htmlFor="birthright">
              Birthright threshold (% of cluster)
            </label>
            <input id="birthright" type="number" min={1} max={100} value={birthright} onChange={(e) => setBirthright(e.target.value)} />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="outlier">
              Outlier threshold (under % of cluster)
            </label>
            <input id="outlier" type="number" min={1} max={100} value={outlier} onChange={(e) => setOutlier(e.target.value)} />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="min-size">
              Minimum cluster size (users)
            </label>
            <input id="min-size" type="number" min={1} value={minSize} onChange={(e) => setMinSize(e.target.value)} />
          </div>
        </div>
        <div className="button-row" style={{ marginTop: 20 }}>
          <button type="button" className="btn btn-primary" disabled={!access.ready} onClick={() => setRan(true)}>
            Build draft roles
          </button>
          {!access.ready ? <span className="muted">Load a user access export and map UserId, Department and JobTitle to continue.</span> : null}
        </div>
      </section>

      {result ? (
        <>
          <section className="section" aria-labelledby="summary-heading">
            <h2 id="summary-heading">2. Summary</h2>
            <p className="muted">
              {datasetLabel}. Detected {result.format} format. Clustered by{' '}
              {result.settings.clusterBy === 'department' ? 'department only' : 'department and job title'}.
            </p>
            <KpiCards items={k} />
            <div className="table-wrap" role="region" aria-label="Steps applied" tabIndex={0} style={{ marginTop: 16 }}>
              <table className="data-table">
                <caption className="visually-hidden">Steps applied</caption>
                <thead>
                  <tr>
                    <th scope="col">Step</th>
                    <th scope="col">Description</th>
                    <th scope="col">Result</th>
                    <th scope="col" className="num">Count</th>
                  </tr>
                </thead>
                <tbody>
                  {TOM_STEPS.map((t) => (
                    <tr key={t.id}>
                      <td className="mono">{t.id}</td>
                      <td>{t.label}</td>
                      <td>{t.result}</td>
                      <td className="num">{t.id === 'TOM-07' ? `${result.steps[t.id]}%` : result.steps[t.id]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="section" aria-labelledby="matrix-heading">
            <h2 id="matrix-heading">3. Role by entitlement matrix</h2>
            <p className="muted">Each cell shows the percentage of the candidate role that holds the entitlement.</p>
            <RoleMatrix result={result} />
          </section>

          <section className="section" aria-labelledby="roles-heading">
            <h2 id="roles-heading">4. Candidate roles</h2>
            <div className="table-wrap" role="region" aria-label="Candidate roles" tabIndex={0}>
              <table className="data-table">
                <caption className="visually-hidden">Candidate roles</caption>
                <thead>
                  <tr>
                    <th scope="col">Candidate role</th>
                    <th scope="col" className="num">Users</th>
                    <th scope="col">Status</th>
                    <th scope="col">Birthright</th>
                    <th scope="col">Common extras</th>
                    <th scope="col">Occasional</th>
                    <th scope="col">Outliers</th>
                  </tr>
                </thead>
                <tbody>
                  {result.roles.map((r) => (
                    <tr key={r.role}>
                      <td>{r.role}</td>
                      <td className="num">{r.users}</td>
                      <td>
                        <span className={`chip ${r.tooSmall ? 'chip-warn' : 'chip-ok'}`}>{r.tooSmall ? 'Too small to model' : 'Modelled'}</span>
                      </td>
                      <td>{r.birthright.join(', ')}</td>
                      <td>{r.commonExtras.join(', ')}</td>
                      <td>{r.occasional.join(', ')}</td>
                      <td>{r.outliers.join(', ')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="section" aria-labelledby="outliers-heading">
            <h2 id="outliers-heading">5. Outlier spotlight</h2>
            <p className="muted">
              Access held by under {result.settings.outlierThreshold}% of a modelled candidate role, or by only one person in it.
            </p>
            <div className="table-wrap table-scroll-tall" role="region" aria-label="Outlier spotlight" tabIndex={0}>
              <table className="data-table">
                <caption className="visually-hidden">Outlier spotlight</caption>
                <thead>
                  <tr>
                    <th scope="col">User</th>
                    <th scope="col">Department</th>
                    <th scope="col">Job title</th>
                    <th scope="col">Entitlement</th>
                    <th scope="col" className="num">Share of role</th>
                    <th scope="col">Reason</th>
                  </tr>
                </thead>
                <tbody>
                  {result.outliers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="muted">No outliers found.</td>
                    </tr>
                  ) : (
                    result.outliers.map((o) => (
                      <tr key={`${o.userId}-${o.entitlement}`}>
                        <td className="mono">{o.userId}</td>
                        <td>{o.department}</td>
                        <td>{o.jobTitle}</td>
                        <td className="mono">{o.entitlement}</td>
                        <td className="num">{o.share}%</td>
                        <td>{o.reason}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="section" aria-labelledby="coverage-heading">
            <h2 id="coverage-heading">6. Coverage by user</h2>
            <p className="muted">Overall, proposed roles explain {result.kpis.coverage}% of access assignments.</p>
            <div className="table-wrap table-scroll-tall" role="region" aria-label="Coverage by user" tabIndex={0}>
              <table className="data-table">
                <caption className="visually-hidden">Coverage by user</caption>
                <thead>
                  <tr>
                    <th scope="col">User</th>
                    <th scope="col">Candidate role</th>
                    <th scope="col" className="num">Entitlements</th>
                    <th scope="col" className="num">Explained</th>
                    <th scope="col" className="num">Coverage</th>
                  </tr>
                </thead>
                <tbody>
                  {result.coverage.map((c) => (
                    <tr key={c.userId}>
                      <td className="mono">{c.userId}</td>
                      <td>{c.role}</td>
                      <td className="num">{c.entitlements}</td>
                      <td className="num">{c.explained}</td>
                      <td className="num">{c.coverage}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="section" aria-labelledby="export-heading">
            <h2 id="export-heading">7. Export</h2>
            <p className="muted">Downloads are built in memory in your browser. Nothing is uploaded or stored.</p>
            <ExportBar
              items={[
                { filename: 'role-entitlement-matrix.csv', label: 'Download matrix CSV', kind: 'csv', build: () => roleEntitlementMatrixCsv(result) },
                { filename: 'proposed-roles.csv', label: 'Download proposed roles CSV', kind: 'csv', build: () => proposedRolesCsv(result) },
                { filename: 'outliers.csv', label: 'Download outliers CSV', kind: 'csv', build: () => outliersCsv(result) },
                { filename: 'tom-draft.md', label: 'Download TOM draft', kind: 'markdown', build: () => tomDraft(result, draftOptions) },
              ]}
              copyMarkdown={() => tomDraft(result, draftOptions)}
            />
          </section>
        </>
      ) : null}
    </AppShell>
  );
}
