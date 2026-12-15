# API Gap Report

## Executive status

Reviewed 11 user-facing routes, shared navigation/search, frontend API services, Express API/store, six SQL files, and the supplied DOCX. The DOCX states an exactly ten-table goal but describes its table inventory and relationships as provisional. The SQL attachments are not a single integrated schema: two incompatible `Skills` definitions exist, `Users` definitions differ, and several target names have no DDL. Therefore there is no verified final table count or complete schema-to-API coverage percentage.

- Existing Express route declarations: 9 patterns (health, four auth, and four generic collection/item methods). Expanded across the six allowed collections: 29 method/resource combinations.
- Existing frontend API service definitions: signup, login, current user, logout, and collection read/create/patch/delete for six collections.
- Existing CRUD route-shape coverage: List, Create, PATCH, DELETE are available for each exposed collection; detail GET and PUT are missing. Nominal CRUD operation coverage is 4/6 = **66.7%**. This does not measure field, relationship, or permission correctness.
- Required API list: proposed in `API_ENDPOINTS.md`. Exact total depends on product decisions for auth reset, export, preferences, and optional relationship views.
- No DRF backend was implemented. Existing API methods are Express and unversioned.

## Schema and documentation discrepancies

- DOCX target names ten tables: Companies, Recruiters, Skills, Resumes, Users, Candidates, Job_seeking_skills, interviews, jobs, applications. It also calls the list provisional and says relationships are not final.
- DDL defines Companies and Recruiters with a valid declared FK; this is the only confirmed FK among the supplied definitions.
- Jobs and Applications DDL exists, but their candidate/job/company integer columns have no declared FKs.
- Candidate-like data is named `Job_Seeker`, not `Candidates`; another `JobSeekers` table has a company-name primary key and unclear purpose.
- `Skills` is defined twice with different primary keys, columns, and nullability. `Users` appears in two incompatible definitions with case-only name differences.
- `Job_seeking_skills` and `interviews` are named in the DOCX but have no CREATE TABLE scripts.
- `Job_Portal_MS.sql` is an assignment query/procedure/view/trigger script, not a clean canonical DDL; it references inconsistent or undefined identifiers. `JOBPORTAL.sql` and `jobs_applications.sql` also contain apparent SQL syntax issues and were not executed.

## Frontend and API gaps

- Existing routes are unversioned; planned DRF routes use `/api/v1/`.
- Existing collection reads return bare arrays. DRF pagination requires adapting frontend collection consumers.
- Generic writes accept arbitrary fields and generate UUID `id`; SQL uses integer IDs (some caller-supplied, some auto-increment), and the server does not validate SQL field names, types, requiredness, uniqueness, or FKs.
- Companies UI expects `industry`, `about`, `open`, `logo`, `color`; the Companies DDL has none of those fields.
- Recruiters UI expects `role` and company name; DDL uses `designation` and `company_id`.
- Jobs UI shape (`type`, `category`, `salary`, `applicants`, `status`, `posted`) differs from its SQL DDL (`job_title`, `company_id`, `location`, `salary`).
- Applications UI displays candidate, position, and company summaries. Its SQL DDL supplies IDs and status/date only, without foreign keys or join contract.
- Candidate UI fixture expects email and skill arrays; `Job_Seeker` has a string `skills` field and no email. Its `user_id` has no FK or unique constraint.
- Current auth API's user shape (`fullName`, roles `job_seeker`/`recruiter`, hashed credentials) does not match SQL `users(username,email,password,role,created_at)`; `Job_Portal_MS.sql` has another incomplete Users definition. Decide canonical account schema and preserve secure password hashing.
- No detail GET, PUT, server-side filters/search/order/pagination, refresh token, export, or relationship endpoint exists.

## Frontend features without working API behavior

- Dashboard metrics partly hardcoded; no summary endpoint.
- Reports KPIs/funnel are hardcoded; monthly chart data comes from a demo collection. No reporting table or materialized aggregate is defined.
- Job posting, application submission, saving jobs, company add, candidate/recruiter invite, profile view, application row actions, and report export are demo alerts/toasts.
- Settings profile fields, notification toggles, appearance, notifications, and mark-read are not persisted.
- Forgot-password is demo-only. Signup confirmation and terms checkbox are validated client-side but not sent to API.
- Landing job search does not fetch data. Candidate/recruiter mailto links open email client rather than call an API.
- Resumes and Skills have SQL but no dedicated upload/management frontend flow. Job-seeking skills and interviews have no DDL or frontend route.

## Relationships, CRUD and permission gaps

- Confirmed: Companies 1-to-many Recruiters via non-null `Recruiters.company_id` FK.
- Unconfirmed: jobs to Companies, applications to jobs/candidates, Job_Seeker to users, Resumes to job seekers, and skills to candidates. These require real FKs or a formally approved API-level relation.
- No endpoint enforces ownership, company scoping, role permissions, candidate privacy, or FK integrity in current generic routes.
- Full update/detail retrieval are missing for all generic collections. Business rules for application status transitions, duplicate applications, deletion/withdrawal, and job archive are unspecified.
- No explicit tables for saved jobs, notifications, preferences, or report snapshots are established. Do not invent storage tables; either derive data, add an approved schema change, or keep those controls non-persistent.

## Recommended corrections

1. Produce one integrated canonical DDL and confirm whether exactly ten tables remains required. Resolve duplicate Skills and Users definitions; decide `Candidates` vs `Job_Seeker` vs `JobSeekers`; define missing join tables and interviews if still in scope.
2. Add and approve intended foreign keys and delete rules among companies, recruiters, jobs, applications, users, candidates, resumes, and skills. State which fields are required and whether IDs are generated.
3. Reconcile frontend field contracts with approved column names, or document serializer transformations. Preserve secure password hashing and never return password data.
4. Confirm public visibility, recruiter/company authorization, application lifecycle, report/export scope, and settings/notification persistence.
5. Freeze DRF v1 JSON, pagination, token, and error formats. Adapt frontend services when backend integration begins; replace unrestricted generic collection writes with explicit validation and permissions.

## DRF compatibility

The proposed versioned routes, HTTP verbs, JSON structures, pagination, status codes, and bearer authentication are compatible with Django REST Framework conventions. Current Express routes do not implement DRF behavior. No backend, database connection, deployment, or frontend UI changes were made.

## Final verification status

Frontend pages/actions are mapped to proposed API operations where justified. Schema-specific mappings cover all DDL found in the supplied scripts, and conflicts are listed in `API_SCHEMA_MAPPING.md`. The source documents do not provide one final integrated schema, so the project's final table count, full-schema CRUD percentage, and all relationship coverage remain unverified. The **66.7%** figure is only the existing generic endpoint method coverage, not schema completeness.

