// Generates the synthetic Taff Valley Services user access export for the RBAC and TOM workshop demo.
// Deterministic: running it again produces identical files. All data is fictional.
import { writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const q = (v) => {
  const s = String(v ?? '');
  return /[",;\n\r]/.test(s) || s !== s.trim() ? `"${s.replace(/"/g, '""')}"` : s;
};
const csv = (headers, rows, { bom = false, delim = ',' } = {}) =>
  (bom ? '\uFEFF' : '') + [headers.join(delim), ...rows.map((r) => headers.map((h) => q(r[h])).join(delim))].join('\r\n') + '\r\n';

const ALL = ['TVS-AllStaff-Intranet', 'TVS-AllStaff-Email'];
const DEPT = {
  Finance: { group: 'TVS-Finance-Shared', owner: 'Carys Vaughan', manager: 'Carys Vaughan' },
  Operations: { group: 'TVS-Operations-Shared', owner: 'Rhys Llewellyn', manager: 'Rhys Llewellyn' },
  'Customer Services': { group: 'TVS-CustomerServices-Shared', owner: 'Ffion Meredith', manager: 'Ffion Meredith' },
  Payroll: { group: 'TVS-Payroll-Shared', owner: 'Owain Bowen', manager: 'Owain Bowen' },
  IT: { group: 'TVS-IT-Shared', owner: 'Seren Parry', manager: 'Seren Parry' },
  'Human Resources': { group: 'TVS-HR-Shared', owner: 'Gethin Griffiths', manager: 'Gethin Griffiths' },
};

// [department, job title, count, birthright job groups, extras as [group, holders]]
const ROLES = [
  ['Finance', 'Finance Analyst', 7, ['TVS-Finance-Ledger-Read', 'TVS-Finance-Reports'], [['TVS-Finance-Ledger-Post', 3], ['TVS-Finance-Treasury-View', 2]]],
  ['Finance', 'Finance Manager', 4, ['TVS-Finance-Ledger-Read', 'TVS-Finance-Reports', 'TVS-Finance-Approver'], [['TVS-Finance-Budget-Admin', 1]]],
  ['Finance', 'Treasury Analyst', 2, ['TVS-Finance-Treasury-View', 'TVS-Finance-Treasury-Payments'], []],
  ['Operations', 'Operations Coordinator', 6, ['TVS-Operations-Scheduler', 'TVS-Operations-Fleet'], [['TVS-Operations-Reports', 2]]],
  ['Operations', 'Warehouse Operative', 7, ['TVS-Operations-Warehouse-Scanner'], [['TVS-Operations-Stock-Adjust', 1]]],
  ['Operations', 'Fleet Supervisor', 3, ['TVS-Operations-Fleet', 'TVS-Operations-Fleet-Admin'], []],
  ['Customer Services', 'Customer Adviser', 8, ['TVS-CustomerServices-CRM', 'TVS-CustomerServices-Telephony'], [['TVS-CustomerServices-Complaints', 3], ['TVS-CustomerServices-Refunds', 2]]],
  ['Customer Services', 'Customer Team Leader', 4, ['TVS-CustomerServices-CRM', 'TVS-CustomerServices-Telephony', 'TVS-CustomerServices-Quality'], [['TVS-CustomerServices-Workforce', 1]]],
  ['Payroll', 'Payroll Officer', 4, ['TVS-Payroll-System', 'TVS-Payroll-Reports'], [['TVS-Payroll-BACS-Submit', 1]]],
  ['Payroll', 'Payroll Manager', 1, ['TVS-Payroll-System', 'TVS-Payroll-Approver'], []],
  ['IT', 'Service Desk Analyst', 5, ['TVS-IT-Ticketing', 'TVS-IT-RemoteSupport'], [['TVS-IT-Software-Deploy', 2]]],
  ['IT', 'Systems Administrator', 3, ['TVS-IT-Ticketing', 'TVS-IT-Server-Admin'], []],
  ['Human Resources', 'HR Adviser', 4, ['TVS-HR-Portal', 'TVS-HR-Records'], [['TVS-HR-Recruitment', 2]]],
  ['Human Resources', 'HR Manager', 2, ['TVS-HR-Portal', 'TVS-HR-Records', 'TVS-HR-Admin'], []],
];

// Planted outliers: [department, job title, index within role, entitlement]
const OUTLIERS = [
  ['Customer Services', 'Customer Adviser', 2, 'TVS-Finance-Ledger-Post'], // leftover from an old department
  ['Operations', 'Warehouse Operative', 5, 'TVS-IT-Server-Admin'],
  ['Human Resources', 'HR Adviser', 1, 'TVS-Payroll-BACS-Submit'],
  ['IT', 'Service Desk Analyst', 3, 'TVS-Operations-Stock-Adjust'],
];

const FIRST = ['Carys','Rhys','Ffion','Owain','Seren','Gethin','Elin','Iwan','Nia','Dylan','Megan','Tomos','Bethan','Huw','Lowri','Gareth','Angharad','Rhian','Steffan','Eleri','Aled','Cerys','Sioned','Ieuan','Catrin','Geraint','Mared','Emrys','Heledd','Llinos','Dewi','Anwen','Macsen','Tegwen','Bryn','Efa','Cai','Nerys','Osian','Mari','Ifan','Gwen','Alun','Eiry','Hywel','Mali','Trystan','Enfys','Gwyn','Alys','Ioan','Meinir','Lewys','Nerys','Hedd','Eirian','Cai','Mabli','Tudur','Beca'];
const LAST = ['Morgan','Evans','Price','Davies','Rees','Lewis','Hughes','Thomas','Jones','Williams','Bevan','Prosser','Watkins','Howells','Vaughan'];
const LOCATIONS = ['Bridgend', 'Cardiff', 'Swansea'];

const users = [];
let uid = 0;
for (const [dept, title, count, base, extras] of ROLES) {
  for (let i = 0; i < count; i++) {
    uid++;
    const name = `${FIRST[(uid - 1) % FIRST.length]} ${LAST[(uid * 4) % LAST.length]}`;
    const ents = new Set([...ALL, DEPT[dept].group, ...base]);
    for (const [g, holders] of extras) if (i < holders) ents.add(g);
    users.push({
      id: `TVU${String(uid).padStart(3, '0')}`,
      name,
      dept,
      title,
      location: LOCATIONS[uid % 3],
      type: uid % 9 === 0 ? 'Contractor' : 'Permanent',
      ents,
      idx: i,
    });
  }
}
for (const [dept, title, idx, ent] of OUTLIERS) {
  const u = users.find((x) => x.dept === dept && x.title === title && x.idx === idx);
  u.ents.add(ent);
}

const long = [];
for (const u of users) {
  for (const e of [...u.ents].sort()) {
    long.push({
      UserId: u.id,
      Department: u.dept,
      JobTitle: u.title,
      Entitlement: e,
      Location: u.location,
      EmploymentType: u.type,
      Manager: DEPT[u.dept].manager,
      DataOwner: DEPT[u.dept].owner,
    });
  }
}

const allEnts = [...new Set(long.map((r) => r.Entitlement))].sort();
const wide = users.map((u) => {
  const row = {
    UserId: u.id,
    Department: u.dept,
    JobTitle: u.title,
    Location: u.location,
    EmploymentType: u.type,
    Manager: DEPT[u.dept].manager,
    DataOwner: DEPT[u.dept].owner,
  };
  for (const e of allEnts) row[e] = u.ents.has(e) ? 'Y' : '';
  return row;
});

const outputs = {
  'user-access-export.csv': csv(['UserId', 'Department', 'JobTitle', 'Entitlement', 'Location', 'EmploymentType', 'Manager', 'DataOwner'], long, { bom: true }),
  'user-access-export-wide.csv': csv(['UserId', 'Department', 'JobTitle', 'Location', 'EmploymentType', 'Manager', 'DataOwner', ...allEnts], wide, { delim: ';' }),
};
for (const dir of ['samples/input', 'src/data']) {
  mkdirSync(join(root, dir), { recursive: true });
  for (const [name, content] of Object.entries(outputs)) writeFileSync(join(root, dir, name), content);
}
console.log('users', users.length, 'long rows', long.length, 'entitlements', allEnts.length, 'departments', new Set(users.map((u) => u.dept)).size, 'titles', ROLES.length);
