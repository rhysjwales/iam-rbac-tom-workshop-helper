import type { Classification, TomResult } from '../rules/cluster';

function chipClass(c: Classification): string {
  switch (c) {
    case 'Birthright':
      return 'chip chip-ok';
    case 'Common extra':
      return 'chip chip-warn';
    case 'Outlier':
      return 'chip chip-danger';
    default:
      return 'chip chip-neutral';
  }
}

/** Role-by-entitlement matrix showing the share of each candidate role that holds each entitlement. */
export function RoleMatrix({ result }: { result: TomResult }) {
  return (
    <div>
      <div className="button-row" style={{ marginBottom: 12 }} aria-label="Matrix legend">
        <span className="chip chip-ok">Birthright</span>
        <span className="chip chip-warn">Common extra</span>
        <span className="chip chip-neutral">Occasional</span>
        <span className="chip chip-danger">Outlier</span>
      </div>
      <div className="table-wrap table-scroll-tall" role="region" aria-label="Role by entitlement matrix" tabIndex={0}>
        <table className="data-table">
          <caption className="visually-hidden">Role by entitlement matrix with the percentage of each candidate role holding each entitlement</caption>
          <thead>
            <tr>
              <th scope="col">Entitlement</th>
              {result.matrix.roles.map((role) => (
                <th scope="col" key={role}>
                  {role}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {result.matrix.rows.map((row) => (
              <tr key={row.entitlement}>
                <th scope="row" style={{ fontWeight: 500 }}>
                  <span className="mono">{row.entitlement}</span>{' '}
                  {row.allStaff ? <span className="chip chip-info">All-staff</span> : null}
                </th>
                {result.matrix.roles.map((role) => {
                  const s = row.shares[role];
                  return (
                    <td key={role} className="num">
                      {s ? (
                        <span className={chipClass(s.classification)} title={`${s.holders} holders: ${s.classification}`}>
                          {s.share}%
                        </span>
                      ) : (
                        <span className="muted" aria-label="Not held">
                          &middot;
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
