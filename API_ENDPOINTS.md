# API Endpoints

## Status legend

- **Existing (unversioned):** present in `backend/server.js`; these are implemented by the current Express demo, not DRF.
- **Proposed:** required or recommended for the frontend’s intended behavior; not implemented. No route here is represented as a Django implementation.
- Prefix target for future DRF: `/api/v1/`. The supplied SQL scripts conflict; source-specific table definitions are captured in `API_SCHEMA_MAPPING.md`. Confirm a canonical integrated schema before implementation.

## Existing endpoint inventory (Express)

| Method and URL | Purpose / payload | Current response and status | Auth |
|---|---|---|---|
| GET `/api/health` | Health check | `{"status":"ok","service":"HireFlow API"}` 200 | None |
| POST `/api/auth/signup` | Required `fullName`, `email`, `password` (8+ chars), `role` (`job_seeker`/`recruiter`) | `{user,token}` 200; validation 400, duplicate 409 | None |
| POST `/api/auth/login` | `email`, `password`; client also sends `remember` | `{user,token}` 200; invalid credentials 401, missing 400 | None |
| POST `/api/auth/google` | `credential` (Google GIS ID token); optional `role` for a new account | `{user,token}` 200; invalid token 401; unverified email 403; invalid role 400; existing email conflict 409; missing server client ID 503 | None; Google token verified server-side |
| GET `/api/auth/me` | Current user | `{user}` 200; invalid/expired 401 | Bearer token |
| POST `/api/auth/logout` | Revoke current session | `{success:true}` 200 | Bearer token |
| GET `/api/{jobs\|companies\|candidates\|recruiters\|applications\|monthly}` | Read whole collection, bare JSON array | 200; unknown collection 404 | Bearer token |
| POST `/api/{collection}` | Create any allowed collection, arbitrary JSON object; server adds `id` | Resource 201; invalid body 400 | Bearer token |
| PATCH `/api/{collection}/{id}` | Merge arbitrary fields into record | Resource 200; invalid body 400, missing 404 | Bearer token |
| DELETE `/api/{collection}/{id}` | Delete record | Empty 204; missing 404 | Bearer token |

Existing frontend API configuration points at unversioned routes. `GET` collection expects a bare array. API client sends JSON and attaches bearer token. No existing `PUT`, detail `GET`, refresh, search/filter query, ordering, pagination, export, or relationship-specific route is present. Signup/login payloads and token shape are coupled to Express. All collection endpoints currently share the same authentication gate, with no role/ownership authorization in route handlers.

## Proposed DRF endpoint inventory

### Authentication and account

The current Express signup/login contract is not a direct fit for the supplied account DDL. `users_candidates.sql` defines `username`, `email`, `password`, optional `role`, and `created_at`; the DOCX's query script has a conflicting incomplete `Users(user_id,email)` fragment. Keep account endpoints in the inventory because the frontend uses them, but finalize field names, role values, identifier type, and password storage against the canonical schema. Persist only a secure password hash; never serialize `password`.

| Method / URL | Purpose and fields | Response / statuses | Auth/permission |
|---|---|---|---|
| POST `/api/v1/auth/registration/` | Create account; `full_name`, `email`, `password`, `role`, optionally `terms_accepted` | User + token pair; 201, 400, 409 | Public; role allowlist and unique email |
| POST `/api/v1/auth/token/` | Login; `email`, `password` | User + access/refresh; 200, 400, 401 | Public; throttled |
| POST `/api/v1/auth/token/refresh/` | `refresh` | New access token; 200, 401 | Valid refresh token |
| POST `/api/v1/auth/logout/` | `refresh` or current session token for revoke | 204; 400/401 | Authenticated; revoke token/session |
| GET `/api/v1/users/me/` | Current user profile | User profile 200; 401 | Authenticated |
| PATCH `/api/v1/users/me/` | Update profile `full_name`, optional profile fields (schema pending) | User profile 200; 400/401 | Authenticated; own profile |
| POST `/api/v1/auth/password-reset/` and POST `/api/v1/auth/password-reset/confirm/` | Optional only if forgot-password flow is made real; email then token/new password | Generic accepted response / success; 200/400 | Public, throttled; avoid account enumeration |

### Jobs

| Method / URL | Purpose and fields | Response / statuses | Auth/permission |
|---|---|---|---|
| GET `/api/v1/jobs/` | Search/list; filters `search`, `category`, `location`, `company`, `status`, `ordering`, `page`, `page_size` | Paginated job objects; 200 | Public published jobs or authenticated per product policy |
| POST `/api/v1/jobs/` | Create job; schema-backed job fields, company relation | Job; 201/400 | Recruiter with company/workspace permission |
| GET `/api/v1/jobs/{id}/` | Job details | Job; 200/404 | Public if published, else authorized |
| PUT `/api/v1/jobs/{id}/` | Full replacement | Job; 200/400/404 | Authorized recruiter |
| PATCH `/api/v1/jobs/{id}/` | Partial fields/status | Job; 200/400/404 | Authorized recruiter |
| DELETE `/api/v1/jobs/{id}/` | Remove job (or archive by policy) | 204/404 | Authorized recruiter; define application retention behavior |

`jobs_applications.sql` defines `jobs`: `job_id INT PRIMARY KEY AUTO_INCREMENT`, nullable `company_id INT`, nullable `job_title VARCHAR(100)`, nullable `location VARCHAR(100)`, nullable `salary DECIMAL(10,2)`. It declares no FK, required-field constraints, or checks. Use these field names/types as the script's evidence only; the job form in the frontend is not implemented and uses a different display shape. Query filters `search`, `location`, `company_id`, `salary_min`, `salary_max`, ordering, and pagination are useful proposals, but no API filtering exists today. Do not assume `company_id` references the supplied `Companies` table until the schemas are integrated (the sample IDs also do not establish a relationship).

### Companies (schema-backed)

The supplied SQL table `Companies` maps to `/api/v1/companies/` and `/api/v1/companies/{company_id}/`. Fields: required `company_name` (string, max 100), required `location` (string, max 100), optional nullable `website` (string, max 255), optional nullable `email` (string, max 255), integer primary key `company_id` supplied by caller because SQL does not declare auto-increment. No unique constraint on name/email is defined.

| Method / URL | Required/optional fields and query | Response / statuses | Auth/permission |
|---|---|---|---|
| GET `/api/v1/companies/` | Optional `search`, `location`, `ordering`, `page`, `page_size` | Paginated company objects; 200 | Public or authenticated policy to confirm |
| POST `/api/v1/companies/` | Required `company_id`, `company_name`, `location`; optional nullable `website`, `email` | Company; 201/400/409 | Authenticated authorized company manager; policy not represented in SQL |
| GET `/api/v1/companies/{company_id}/` | Integer PK path | Company; 200/404 | Same visibility policy as list |
| PUT `/api/v1/companies/{company_id}/` | Full row fields; required non-null fields | Company; 200/400/404 | Authorized company manager |
| PATCH `/api/v1/companies/{company_id}/` | Any mutable SQL fields | Company; 200/400/404 | Authorized company manager |
| DELETE `/api/v1/companies/{company_id}/` | Integer PK path | 204/404; related recruiter delete behavior must follow actual DB FK default | Authorized company manager; FK may prevent deleting referenced companies |

Current UI expects additional company fields (`industry`, `about`, `open`, `logo`, `color`) that are absent from SQL. Do not return them as persisted schema fields without an approved schema change; use client defaults or revise UI/contracts. `open` could only be derived if a jobs schema later establishes the relevant relationship.

### Recruiters (schema-backed)

The supplied SQL table `Recruiters` maps to `/api/v1/recruiters/` and `/api/v1/recruiters/{recruiter_id}/`. Fields: integer PK `recruiter_id` (not auto-increment in SQL), required integer FK `company_id`, required `recruiter_name` (string, max 100), optional nullable `designation` (string, max 100), `email` (string, max 255), `phone` (string, max 20). The FK targets `Companies.company_id`; one company may have multiple recruiters. No `ON DELETE` action is specified.

| Method / URL | Required/optional fields and query | Response / statuses | Auth/permission |
|---|---|---|---|
| GET `/api/v1/recruiters/` | Optional `search`, `company_id`, `ordering`, `page`, `page_size` | Paginated recruiter objects; may include company summary; 200 | Authenticated recruiter/company scope; public exposure undecided |
| POST `/api/v1/recruiters/` | Required `recruiter_id`, `company_id`, `recruiter_name`; optional nullable `designation`, `email`, `phone` | Recruiter; 201/400/404/409 | Authorized company manager; reject unknown company FK |
| GET `/api/v1/recruiters/{recruiter_id}/` | Integer PK path | Recruiter; 200/404 | Authorized scope |
| PUT `/api/v1/recruiters/{recruiter_id}/` | Full row fields including required company FK | Recruiter; 200/400/404 | Authorized company manager |
| PATCH `/api/v1/recruiters/{recruiter_id}/` | Any mutable fields; validate company change | Recruiter; 200/400/404 | Authorized company manager |
| DELETE `/api/v1/recruiters/{recruiter_id}/` | Integer PK path | 204/404 | Authorized company manager |

Current UI expects recruiter `role` and company display string; map `designation` to the UI role label and resolve `company_id` to a company name, or update the UI contract. `users_candidates.sql` defines `Job_Seeker`, not `Candidates`; candidate endpoints below remain provisional until the canonical schema confirms this mapping. Candidate personal data must be limited to authorized recruiters and self. `POST` invitation/message actions are not currently functional requirements; do not add unless those buttons receive real workflows.

### Candidate profiles (provisional mapping to `Job_Seeker`)

`users_candidates.sql` defines `Job_Seeker(seeker_id INT AUTO_INCREMENT PRIMARY KEY, user_id INT NULL, full_name VARCHAR(100) NOT NULL, phone VARCHAR(15) NULL, education VARCHAR(100) NULL, skills VARCHAR(200) NULL, experience INT NULL, city VARCHAR(50) NULL)`. It declares no FK or unique constraint on `user_id`; do not assume one-to-one linkage with accounts. The React UI's `candidates` collection resembles this entity but expects `name`, `role`, `location`, `skills[]`, `email`, and experience text, so adapters or schema changes are needed.

| Method / URL | Purpose and fields | Response / statuses | Auth/permission |
|---|---|---|---|
| GET `/api/v1/candidates/` | Provisional candidate list; `search`, `city`, `ordering`, pagination | Paginated candidate objects; 200 | Recruiter access to permitted profiles; candidate self scope |
| POST `/api/v1/candidates/` | Provisional profile create; `full_name` required, other DDL fields optional | Candidate; 201/400 | Authenticated candidate self or authorized administrator |
| GET `/api/v1/candidates/{seeker_id}/` | Candidate profile | Candidate; 200/404 | Candidate self or authorized recruiter |
| PUT `/api/v1/candidates/{seeker_id}/` | Full profile replacement with required `full_name` | Candidate; 200/400/404 | Own profile or authorized administrator |
| PATCH `/api/v1/candidates/{seeker_id}/` | Partial profile update | Candidate; 200/400/404 | Own profile or authorized administrator |
| DELETE `/api/v1/candidates/{seeker_id}/` | Remove/deactivate candidate profile per retention policy | 204/404 | Own profile or authorized administrator |

### Applications and relationships

`jobs_applications.sql` defines `applications`: `application_id INT AUTO_INCREMENT PRIMARY KEY`, nullable `job_id INT`, `candidate_id INT`, `application_date DATE`, and `status VARCHAR(50)`. It declares no FK, requiredness, or status check. Do not claim its `job_id` or `candidate_id` are relational links until constraints are added/confirmed. The UI needs a connected job and candidate view; a schema change or reviewed FK mapping is required to guarantee that.

| Method / URL | Purpose and fields | Response / statuses | Auth/permission |
|---|---|---|---|
| GET `/api/v1/applications/` | Pipeline list; filters `search`, `status`, `job`, `candidate`, `company`, ordering/page/page_size | Paginated applications with documented related summaries; 200 | Recruiter authorized to pipeline; job seeker sees own only |
| POST `/api/v1/applications/` | Apply; required schema-backed job reference and candidate/profile data | Application; 201, 400, 409 duplicate | Authenticated job seeker; published/open job |
| GET `/api/v1/applications/{id}/` | Application details | Application; 200/404 | Owner or authorized recruiter |
| PUT `/api/v1/applications/{id}/` | Full replacement if product allows; normally avoid for workflow | Application; 200/400/404 | Owner/recruiter policy; restrict fields |
| PATCH `/api/v1/applications/{id}/` | Update status/notes/scheduling fields | Application; 200/400/403/404 | Recruiter controls workflow status; applicant controls only permitted fields |
| DELETE `/api/v1/applications/{id}/` | Withdraw/delete according to retention policy | 204/404 | Applicant own or authorized admin; define audit/retention |
| GET `/api/v1/jobs/{id}/applications/` | Job-scoped pipeline relationship view | Paginated applications; 200/404 | Authorized recruiter |
| GET `/api/v1/candidates/{id}/applications/` | Candidate application history | Paginated applications; 200/404 | Candidate self or authorized recruiter |

CRUD breadth is listed for coverage. Full update/delete may be disallowed by business rules; define allowed fields and audit policy before implementing.

### Dashboard, reports, exports, preferences

| Method / URL | Purpose / parameters | Response / statuses | Auth/permission |
|---|---|---|---|
| GET `/api/v1/dashboard/summary/` | Counts and recent job/application summaries; `search` optionally | `{counts,recent_jobs,recent_applications}`; 200 | Authenticated; scoped to role/workspace |
| GET `/api/v1/reports/hiring/` | KPI/funnel/trend data; `start_date`, `end_date`, optional company/job | `{kpis,funnel,series}`; 200/400 | Recruiter/report permission |
| GET `/api/v1/reports/application-trends/` | Chart series; date range and interval | `{results:[{period,applications,hires}]}`; 200 | Authenticated, scoped |
| GET `/api/v1/reports/hiring/export/` | Application/report CSV or file; same filters; optionally `format=csv` | File response 200; 400 | Recruiter/report permission |
| PATCH `/api/v1/users/me/preferences/` | Persist notification/appearance settings; fields must be finalized | Preference object; 200/400 | Own account |

Export buttons currently only show alerts; exact export content and format are unspecified. `monthly` is currently a collection endpoint, but no static monthly table is established by schema. Prefer derived reports unless schema says otherwise.

## DRF response examples

Paginated jobs: `{"count":1,"next":null,"previous":null,"results":[{"id":"…","title":"…","company":{"id":"…","name":"…"},"location":"…","category":"…","status":"…"}]}`. Confirm every field and nesting against the supplied schema.

Validation failure: `{"email":["Enter a valid email address."]}`. Do not expose database internals, password hashes, salts, or private session data.

## Query and status conventions

Use `search`, `ordering`, `page`, and `page_size` consistently. Whitelist ordering fields. Use comma-separated ordering only if explicitly supported. Filters should be resource-specific and validated. DRF page-number pagination is suitable; proposed defaults: page size 20, configurable maximum 100 (confirm product need). Existing client does not support paginated envelopes, so frontend adaptation is required. Use 200/201/204/400/401/403/404/409/429 consistently; document action-specific exceptions.
