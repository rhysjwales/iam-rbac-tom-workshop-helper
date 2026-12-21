# Draft access model (target operating model)

Dataset: Taff Valley Services user access export (fictional)

Source file: user-access-export.csv (long format)

Settings: cluster by department and job title, birthright threshold 80%, outlier threshold under 10% or held by one person, minimum cluster size 3.

This draft is a starting point for a workshop with data owners. Every proposed role and open decision needs their confirmation before it becomes policy.

## Summary

| Measure | Value |
|---|---|
| Users | 60 |
| Distinct entitlements | 39 |
| Access assignments | 327 |
| Candidate roles (TOM-01) | 14 |
| Modelled roles | 11 |
| Too small to model (TOM-05) | 3 |
| Birthright role entitlements (TOM-02) | 56 |
| Common extras for decision (TOM-03) | 5 |
| Outlier assignments (TOM-04) | 8 |
| All-staff birthright entitlements (TOM-06) | 2 |
| Overall coverage (TOM-07) | 87.5% |

## Steps applied

| ID | Step or check | Result | Count |
|---|---|---|---|
| TOM-01 | Group users into candidate roles by the chosen cluster key | Candidate role per department and job title | 14 |
| TOM-02 | Birthright: entitlement held by at least the birthright threshold of the cluster | Proposed role membership | 56 |
| TOM-03 | Common extra: held by 30% up to the birthright threshold | Flag for data-owner decision | 5 |
| TOM-04 | Outlier: held by under the outlier threshold, or by one person in the cluster | Outlier spotlight list | 8 |
| TOM-05 | Cluster smaller than the minimum size | Marked 'too small to model', listed separately | 3 |
| TOM-06 | Same entitlement in every department's birthright | Proposed all-staff birthright role | 2 |
| TOM-07 | Coverage: share of each user's access explained by proposed roles | Per-user and overall coverage percentage | 87.5% |

## Birthright rules

- All-staff birthright: every employee receives TVS-AllStaff-Email, TVS-AllStaff-Intranet.
- Role birthright: a member of a candidate role receives every entitlement held by at least 80% of that role.
- Common extras (30% up to 80%) are not granted automatically. The data owner decides whether each becomes birthright, request-only or is removed.
- Access outside the proposed roles is requested individually, approved by the data owner and reviewed periodically.

## Role catalogue

### Customer Services | Customer Adviser (8 users)

- Birthright: TVS-AllStaff-Email, TVS-AllStaff-Intranet, TVS-CustomerServices-CRM, TVS-CustomerServices-Shared, TVS-CustomerServices-Telephony
- Common extras for decision: TVS-CustomerServices-Complaints
- Occasional extras: TVS-CustomerServices-Refunds
- Outliers: TVS-Finance-Ledger-Post

### Customer Services | Customer Team Leader (4 users)

- Birthright: TVS-AllStaff-Email, TVS-AllStaff-Intranet, TVS-CustomerServices-CRM, TVS-CustomerServices-Quality, TVS-CustomerServices-Shared, TVS-CustomerServices-Telephony
- Common extras for decision: None
- Occasional extras: None
- Outliers: TVS-CustomerServices-Workforce

### Finance | Finance Analyst (7 users)

- Birthright: TVS-AllStaff-Email, TVS-AllStaff-Intranet, TVS-Finance-Ledger-Read, TVS-Finance-Reports, TVS-Finance-Shared
- Common extras for decision: TVS-Finance-Ledger-Post
- Occasional extras: TVS-Finance-Treasury-View
- Outliers: None

### Finance | Finance Manager (4 users)

- Birthright: TVS-AllStaff-Email, TVS-AllStaff-Intranet, TVS-Finance-Approver, TVS-Finance-Ledger-Read, TVS-Finance-Reports, TVS-Finance-Shared
- Common extras for decision: None
- Occasional extras: None
- Outliers: TVS-Finance-Budget-Admin

### Human Resources | HR Adviser (4 users)

- Birthright: TVS-AllStaff-Email, TVS-AllStaff-Intranet, TVS-HR-Portal, TVS-HR-Records, TVS-HR-Shared
- Common extras for decision: TVS-HR-Recruitment
- Occasional extras: None
- Outliers: TVS-Payroll-BACS-Submit

### IT | Service Desk Analyst (5 users)

- Birthright: TVS-AllStaff-Email, TVS-AllStaff-Intranet, TVS-IT-RemoteSupport, TVS-IT-Shared, TVS-IT-Ticketing
- Common extras for decision: TVS-IT-Software-Deploy
- Occasional extras: None
- Outliers: TVS-Operations-Stock-Adjust

### IT | Systems Administrator (3 users)

- Birthright: TVS-AllStaff-Email, TVS-AllStaff-Intranet, TVS-IT-Server-Admin, TVS-IT-Shared, TVS-IT-Ticketing
- Common extras for decision: None
- Occasional extras: None
- Outliers: None

### Operations | Fleet Supervisor (3 users)

- Birthright: TVS-AllStaff-Email, TVS-AllStaff-Intranet, TVS-Operations-Fleet, TVS-Operations-Fleet-Admin, TVS-Operations-Shared
- Common extras for decision: None
- Occasional extras: None
- Outliers: None

### Operations | Operations Coordinator (6 users)

- Birthright: TVS-AllStaff-Email, TVS-AllStaff-Intranet, TVS-Operations-Fleet, TVS-Operations-Scheduler, TVS-Operations-Shared
- Common extras for decision: TVS-Operations-Reports
- Occasional extras: None
- Outliers: None

### Operations | Warehouse Operative (7 users)

- Birthright: TVS-AllStaff-Email, TVS-AllStaff-Intranet, TVS-Operations-Shared, TVS-Operations-Warehouse-Scanner
- Common extras for decision: None
- Occasional extras: None
- Outliers: TVS-IT-Server-Admin, TVS-Operations-Stock-Adjust

### Payroll | Payroll Officer (4 users)

- Birthright: TVS-AllStaff-Email, TVS-AllStaff-Intranet, TVS-Payroll-Reports, TVS-Payroll-Shared, TVS-Payroll-System
- Common extras for decision: None
- Occasional extras: None
- Outliers: TVS-Payroll-BACS-Submit

## Too small to model (TOM-05)

| Candidate role | Users | Entitlements held |
|---|---|---|
| Finance \| Treasury Analyst | 2 | TVS-AllStaff-Email, TVS-AllStaff-Intranet, TVS-Finance-Shared, TVS-Finance-Treasury-Payments, TVS-Finance-Treasury-View |
| Human Resources \| HR Manager | 2 | TVS-AllStaff-Email, TVS-AllStaff-Intranet, TVS-HR-Admin, TVS-HR-Portal, TVS-HR-Records, TVS-HR-Shared |
| Payroll \| Payroll Manager | 1 | TVS-AllStaff-Email, TVS-AllStaff-Intranet, TVS-Payroll-Approver, TVS-Payroll-Shared, TVS-Payroll-System |

These roles are listed for a manual decision, for example merging them into a wider role or keeping access request-only.

## Outlier spotlight (TOM-04)

| User | Candidate role | Entitlement | Reason |
|---|---|---|---|
| TVU038 | Customer Services \| Customer Team Leader | TVS-CustomerServices-Workforce | Held by only one person in the candidate role |
| TVU008 | Finance \| Finance Manager | TVS-Finance-Budget-Admin | Held by only one person in the candidate role |
| TVU032 | Customer Services \| Customer Adviser | TVS-Finance-Ledger-Post | Held by only one person in the candidate role |
| TVU025 | Operations \| Warehouse Operative | TVS-IT-Server-Admin | Held by only one person in the candidate role |
| TVU020 | Operations \| Warehouse Operative | TVS-Operations-Stock-Adjust | Held by only one person in the candidate role |
| TVU050 | IT \| Service Desk Analyst | TVS-Operations-Stock-Adjust | Held by only one person in the candidate role |
| TVU042 | Payroll \| Payroll Officer | TVS-Payroll-BACS-Submit | Held by only one person in the candidate role |
| TVU056 | Human Resources \| HR Adviser | TVS-Payroll-BACS-Submit | Held by only one person in the candidate role |

## Open decisions for data owners

1. Customer Services | Customer Adviser: should TVS-CustomerServices-Complaints become birthright, stay request-only, or be removed?
2. Finance | Finance Analyst: should TVS-Finance-Ledger-Post become birthright, stay request-only, or be removed?
3. Human Resources | HR Adviser: should TVS-HR-Recruitment become birthright, stay request-only, or be removed?
4. IT | Service Desk Analyst: should TVS-IT-Software-Deploy become birthright, stay request-only, or be removed?
5. Operations | Operations Coordinator: should TVS-Operations-Reports become birthright, stay request-only, or be removed?
6. Finance | Treasury Analyst has only 2 users. Merge it into a wider role, or keep its access request-only?
7. Human Resources | HR Manager has only 2 users. Merge it into a wider role, or keep its access request-only?
8. Payroll | Payroll Manager has only 1 user. Merge it into a wider role, or keep its access request-only?
9. Review the 8 outlier assignments. Confirm each is still needed, including any left over from an old department or role.

## Coverage (TOM-07)

Proposed roles explain 87.5% of all access assignments.

| User | Candidate role | Entitlements | Explained by roles | Coverage |
|---|---|---|---|---|
| TVU001 | Finance \| Finance Analyst | 7 | 5 | 71.4% |
| TVU002 | Finance \| Finance Analyst | 7 | 5 | 71.4% |
| TVU003 | Finance \| Finance Analyst | 6 | 5 | 83.3% |
| TVU004 | Finance \| Finance Analyst | 5 | 5 | 100% |
| TVU005 | Finance \| Finance Analyst | 5 | 5 | 100% |
| TVU006 | Finance \| Finance Analyst | 5 | 5 | 100% |
| TVU007 | Finance \| Finance Analyst | 5 | 5 | 100% |
| TVU008 | Finance \| Finance Manager | 7 | 6 | 85.7% |
| TVU009 | Finance \| Finance Manager | 6 | 6 | 100% |
| TVU010 | Finance \| Finance Manager | 6 | 6 | 100% |
| TVU011 | Finance \| Finance Manager | 6 | 6 | 100% |
| TVU012 | Finance \| Treasury Analyst | 5 | 2 | 40% |
| TVU013 | Finance \| Treasury Analyst | 5 | 2 | 40% |
| TVU014 | Operations \| Operations Coordinator | 6 | 5 | 83.3% |
| TVU015 | Operations \| Operations Coordinator | 6 | 5 | 83.3% |
| TVU016 | Operations \| Operations Coordinator | 5 | 5 | 100% |
| TVU017 | Operations \| Operations Coordinator | 5 | 5 | 100% |
| TVU018 | Operations \| Operations Coordinator | 5 | 5 | 100% |
| TVU019 | Operations \| Operations Coordinator | 5 | 5 | 100% |
| TVU020 | Operations \| Warehouse Operative | 5 | 4 | 80% |
| TVU021 | Operations \| Warehouse Operative | 4 | 4 | 100% |
| TVU022 | Operations \| Warehouse Operative | 4 | 4 | 100% |
| TVU023 | Operations \| Warehouse Operative | 4 | 4 | 100% |
| TVU024 | Operations \| Warehouse Operative | 4 | 4 | 100% |
| TVU025 | Operations \| Warehouse Operative | 5 | 4 | 80% |
| TVU026 | Operations \| Warehouse Operative | 4 | 4 | 100% |
| TVU027 | Operations \| Fleet Supervisor | 5 | 5 | 100% |
| TVU028 | Operations \| Fleet Supervisor | 5 | 5 | 100% |
| TVU029 | Operations \| Fleet Supervisor | 5 | 5 | 100% |
| TVU030 | Customer Services \| Customer Adviser | 7 | 5 | 71.4% |
| TVU031 | Customer Services \| Customer Adviser | 7 | 5 | 71.4% |
| TVU032 | Customer Services \| Customer Adviser | 7 | 5 | 71.4% |
| TVU033 | Customer Services \| Customer Adviser | 5 | 5 | 100% |
| TVU034 | Customer Services \| Customer Adviser | 5 | 5 | 100% |
| TVU035 | Customer Services \| Customer Adviser | 5 | 5 | 100% |
| TVU036 | Customer Services \| Customer Adviser | 5 | 5 | 100% |
| TVU037 | Customer Services \| Customer Adviser | 5 | 5 | 100% |
| TVU038 | Customer Services \| Customer Team Leader | 7 | 6 | 85.7% |
| TVU039 | Customer Services \| Customer Team Leader | 6 | 6 | 100% |
| TVU040 | Customer Services \| Customer Team Leader | 6 | 6 | 100% |
| TVU041 | Customer Services \| Customer Team Leader | 6 | 6 | 100% |
| TVU042 | Payroll \| Payroll Officer | 6 | 5 | 83.3% |
| TVU043 | Payroll \| Payroll Officer | 5 | 5 | 100% |
| TVU044 | Payroll \| Payroll Officer | 5 | 5 | 100% |
| TVU045 | Payroll \| Payroll Officer | 5 | 5 | 100% |
| TVU046 | Payroll \| Payroll Manager | 5 | 2 | 40% |
| TVU047 | IT \| Service Desk Analyst | 6 | 5 | 83.3% |
| TVU048 | IT \| Service Desk Analyst | 6 | 5 | 83.3% |
| TVU049 | IT \| Service Desk Analyst | 5 | 5 | 100% |
| TVU050 | IT \| Service Desk Analyst | 6 | 5 | 83.3% |
| TVU051 | IT \| Service Desk Analyst | 5 | 5 | 100% |
| TVU052 | IT \| Systems Administrator | 5 | 5 | 100% |
| TVU053 | IT \| Systems Administrator | 5 | 5 | 100% |
| TVU054 | IT \| Systems Administrator | 5 | 5 | 100% |
| TVU055 | Human Resources \| HR Adviser | 6 | 5 | 83.3% |
| TVU056 | Human Resources \| HR Adviser | 7 | 5 | 71.4% |
| TVU057 | Human Resources \| HR Adviser | 5 | 5 | 100% |
| TVU058 | Human Resources \| HR Adviser | 5 | 5 | 100% |
| TVU059 | Human Resources \| HR Manager | 6 | 2 | 33.3% |
| TVU060 | Human Resources \| HR Manager | 6 | 2 | 33.3% |

## RACI for the access model

R (Responsible), A (Accountable), C (Consulted), I (Informed). Adjust names and assignments in the workshop.

| Activity | Data owner | Line manager | IAM | IT operations | Audit |
|---|---|---|---|---|---|
| Role ownership | A | C | R | I | I |
| Access approval | A | R | C | I | I |
| Access review | A | R | C | I | C |
| Access removal | I | R | A | R | I |

| Data owner | Name | Signature | Date |
|---|---|---|
| Customer Services | | | |
| Finance | | | |
| Human Resources | | | |
| IT | | | |
| Operations | | | |
| Payroll | | | |

---

Generated locally by the RBAC and TOM Workshop Helper demo. All processing happens in the browser and nothing is uploaded.
