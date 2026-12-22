# RBAC & TOM Workshop Helper

A 100% client-side, zero-upload browser demo that turns a raw user access export into candidate roles, draft birthright entitlements, common extras for decision and an outlier list, ready for an access-model workshop with data owners.

This is a practical demo of identity and access management practice, using a fictional user access export for **Taff Valley Services**. All sample data is synthetic.

Live demo: [https://rhysj.wales/tools/rbac-tom-workshop/](https://rhysj.wales/tools/rbac-tom-workshop/)

## Privacy & Security Guarantees

- **100% local execution:** CSV parsing, clustering, coverage and exports all happen in browser memory.
- **Zero network requests:** no backend, telemetry, analytics, CDN fonts or CDN scripts. Fonts fall back to clean system fonts.
- **Strict Content Security Policy (CSP):** `index.html` enforces `default-src 'self'; connect-src 'none'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self';`.
- **No browser persistence:** nothing is written to `localStorage`, `sessionStorage`, `IndexedDB` or cookies. Refreshing the page clears everything.
- **Downloads use Blob URLs only**, created in memory.
- **Offline Check pill** in the header reflects `navigator.onLine`.
- **Theme follows your system** light or dark setting. There is no per-app theme toggle.

## Features

- Dropzone with drag and drop or a keyboard-accessible file picker.
- Accepts long format (one row per user and entitlement) and wide format (one row per user, one column per entitlement marked Y). Wide files are detected when no Entitlement column is mapped.
- Column mapper that matches headers by name and common alternatives, lets you fix a wrong match, and flags missing required columns.
- Demo buttons for the long and wide versions of the fictional Taff Valley Services export.
- Settings: cluster by Department plus JobTitle (default) or Department only; birthright threshold (default 80%); outlier threshold (default under 10%, and anything held by one person); minimum cluster size (default 3).
- KPI cards for candidate roles, birthright entitlements, outliers and coverage, plus a role-by-entitlement matrix with percentages.
- Exports: `role-entitlement-matrix.csv`, `proposed-roles.csv` (role, entitlement, share of cluster, classification), `outliers.csv` and `tom-draft.md` (role catalogue, birthright rules, open decisions for data owners, and a RACI for role ownership, approval, review and removal).

## Input formats

| File | Required columns | Optional columns |
|---|---|---|
| User access export (long) | `UserId`, `Department`, `JobTitle`, `Entitlement` | `Location`, `EmploymentType`, `Manager`, `DataOwner` |
| Wide format alternative | `UserId`, `Department`, `JobTitle`, then one column per entitlement with Y or blank | Same as above |

Comma, semicolon and tab delimited files are accepted, as are UTF-8 files with a byte order mark. Duplicate rows for the same user and entitlement are counted once.

## Steps and checks

| ID | Step or check | Result |
|---|---|---|
| TOM-01 | Group users into candidate roles by the chosen cluster key | Candidate role per department and job title |
| TOM-02 | Birthright: entitlement held by at least the birthright threshold of the cluster | Proposed role membership |
| TOM-03 | Common extra: held by 30% up to the birthright threshold | Flag for data-owner decision |
| TOM-04 | Outlier: held by under the outlier threshold, or by one person in the cluster | Outlier spotlight list |
| TOM-05 | Cluster smaller than the minimum size | Marked 'too small to model', listed separately |
| TOM-06 | Same entitlement in every department's birthright | Proposed all-staff birthright role |
| TOM-07 | Coverage: share of each user's access explained by proposed roles | Per-user and overall coverage percentage |

Entitlements held by between the outlier threshold and 30% of a cluster, by more than one person, are classed as "Occasional" and listed in the role catalogue. An entitlement counts towards a user's coverage when it is birthright for their candidate role or an all-staff birthright. Clusters marked too small to model are not spotlighted for outliers; they are listed separately for a manual decision.

## Sample result

Running the demo data (60 users, 6 departments, 14 job titles, 327 access assignments) gives:

| Step | Result |
|---|---|
| TOM-01 candidate roles | 14 |
| TOM-02 birthright role entitlements | 56 |
| TOM-03 common extras | 5 |
| TOM-04 outlier assignments | 8 |
| TOM-05 too small to model | 3 |
| TOM-06 all-staff birthright entitlements | 2 |
| TOM-07 overall coverage | 87.5% |

The wide format demo file gives the same results. Clustering by department only gives 6 candidate roles and 78% coverage.

The demo inputs and exported results are committed under [`samples/`](./samples):

- `samples/input/user-access-export.csv` (long format, UTF-8 with BOM)
- `samples/input/user-access-export-wide.csv` (wide format, semicolon delimited)
- `samples/output/role-entitlement-matrix.csv`
- `samples/output/proposed-roles.csv`
- `samples/output/outliers.csv`
- `samples/output/tom-draft.md`

## Files

- `index.html`: CSP and page shell.
- `src/App.tsx`: tool layout and state.
- `src/shell/`: shared zero-upload tool shell, copied verbatim from `iam-three-way-access-reconciler`.
- `src/rules/cluster.ts`: TOM-01 to TOM-07.
- `src/rules/exports.ts`: CSV and Markdown export builders.
- `src/components/RoleMatrix.tsx`: role-by-entitlement matrix.
- `src/data/`: column definitions and the demo CSVs.
- `scripts/`: regenerate the demo data and sample outputs (`npm run samples`).

## Local Development

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

### Testing & Production Build

```bash
# Run the Vitest unit test suite
npm test

# Type-check with TypeScript (strict mode) and build the production bundle
npm run build

# Preview the built static site locally
npm run preview

# Regenerate the demo data and sample outputs
npm run samples
```

## Deployment

`vite.config.ts` uses a relative base path (`base: './'`), so the built `dist/` bundle works when dropped under `rhysj.wales/tools/rbac-tom-workshop/`.

## Ideas for later

- Similarity-based clustering for users whose job titles are inconsistent.
- Let data owners mark decisions in the browser and export the agreed model.
