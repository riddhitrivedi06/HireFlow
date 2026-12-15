# API Schema Mapping

## Source interpretation

The supplied `Job_Portal_MS Documentation.docx` says the project targets exactly ten tables, but its status table calls six labels provisional and says the full table list and relationships are not final. The SQL attachments contain several overlapping scripts rather than one integrated schema. They are treated as references to inspect, not instructions to execute; no SQL was run. This document records each definition as supplied and flags collisions. Do not treat the result as an approved, runnable ten-table schema.

The DOCX's stated target labels are `Companies`, `Recruiters`, `Skills`, `Resumes`, `Users`, `Candidates`, `Job_seeking_skills`, `interviews`, `jobs`, and `applications`. The submitted DDL does not cleanly define that exact list.

## Table definitions found in supplied SQL

| Source file | Table definition | Fields and declared constraints | Frontend/API mapping |
|---|---|---|---|
| `Companies_Recruiters.sql` | `Companies` | `company_id INT PRIMARY KEY`; `company_name VARCHAR(100) NOT NULL`; `location VARCHAR(100) NOT NULL`; `website VARCHAR(255) NULL`; `email VARCHAR(255) NULL`. No auto-increment or alternate unique key. | Companies directory and recruiter company relation. CRUD `/api/v1/companies/`; UI additionally expects unsupported `industry`, `about`, `open`, `logo`, `color`. |
| `Companies_Recruiters.sql` | `Recruiters` | `recruiter_id INT PRIMARY KEY`; `company_id INT NOT NULL`; `recruiter_name VARCHAR(100) NOT NULL`; `designation VARCHAR(100) NULL`; `email VARCHAR(255) NULL`; `phone VARCHAR(20) NULL`; FK `company_id` -> `Companies.company_id`. No auto-increment or explicit `ON DELETE`. | Recruiter directory. CRUD `/api/v1/recruiters/`; UI `role` maps to `designation`; company label resolves from FK. |
| `jobs_applications.sql` | `jobs` | `job_id INT PRIMARY KEY AUTO_INCREMENT`; `company_id INT NULL`; `job_title VARCHAR(100) NULL`; `location VARCHAR(100) NULL`; `salary DECIMAL(10,2) NULL`. No FK or checks. | Jobs UI/list/search and job detail. CRUD `/api/v1/jobs/`; UI display fields `title`, `company`, `type`, `category`, `salary`, `applicants`, `status`, `posted` do not match these columns. |
| `jobs_applications.sql` | `applications` | `application_id INT PRIMARY KEY AUTO_INCREMENT`; `job_id INT NULL`; `candidate_id INT NULL`; `application_date DATE NULL`; `status VARCHAR(50) NULL`. No FKs/checks. | Applications UI. CRUD `/api/v1/applications/`; candidate/job links are only integer columns, not declared relationships. UI also displays joined person, role, and company fields. |
| `users_candidates.sql` | `users` | `user_id INT PRIMARY KEY AUTO_INCREMENT`; `username VARCHAR(50) NOT NULL`; `email VARCHAR(100) UNIQUE NOT NULL`; `password VARCHAR(100) NOT NULL`; `role VARCHAR(20) NULL`; `created_at DATE NULL`. No explicit password hashing strategy or role check. | Auth/account is relevant, but login currently requires `fullName` at signup, uses `job_seeker`/`recruiter`, and server stores hash/salt. Do not expose password. Reconcile role and password handling before integration. |
| `users_candidates.sql` | `Job_Seeker` | `seeker_id INT PRIMARY KEY AUTO_INCREMENT`; `user_id INT NULL`; `full_name VARCHAR(100) NOT NULL`; `phone VARCHAR(15) NULL`; `education VARCHAR(100) NULL`; `skills VARCHAR(200) NULL`; `experience INT NULL`; `city VARCHAR(50) NULL`. No FK or unique constraint on `user_id`. | Candidate directory is a tentative mapping. UI expects `name`, `role`, `location`, `skills[]`, `email`, experience text; resolve fields and account linkage before using `/candidates/`. |
| `Resumes_skills.sql` | `Resumes` | `Resume_ID INT PRIMARY KEY`; `Job_Seeker_ID INT NULL`; `Resume_Name VARCHAR(100) NULL`; `File_Path VARCHAR(255) NULL`; `Upload_Date DATE NULL`. No FK. | No resume upload/view feature is present in current frontend; do not add resume API as a current UI requirement. If added later, file storage and ownership policy need definition. |
| `Resumes_skills.sql` | `Skills` definition A | `Skill_ID INT PRIMARY KEY`; `Skill_Name VARCHAR(100) NULL`; `Skill_Category VARCHAR(100) NULL`; `Skill_Level VARCHAR(50) NULL`; `Description VARCHAR(255) NULL`. | No standalone skills management page. Candidate card skills are displayed as a string array in mock data; mapping to this table is not specified. |
| `JOBPORTAL.sql` | `JobSeekers` | `Company_Name VARCHAR(30) PRIMARY KEY`; `Position_Title VARCHAR(30) NOT NULL`; `Compensation INT DEFAULT 0`; `WorkType VARCHAR(10) NULL`; `JobStatus VARCHAR(10) NULL`. It has no user/candidate ID and does not resemble `Job_Seeker`; semantic intent is unclear. | No reliable frontend/API mapping. Conflicts with `Job_Seeker` as a candidate-like table; obtain owner clarification. |
| `JOBPORTAL.sql` | `Skills` definition B | `SkillName VARCHAR(50) PRIMARY KEY`; `ProefficiencyLevel VARCHAR(20) NOT NULL`; `ResumeProof VARCHAR(100) DEFAULT 'URLlink'`; `Target VARCHAR(100) NULL`. | Conflicts with `Skills` definition A in table name, key, columns, and nullability. Do not select one without schema owner approval. |
| `Job_Portal_MS.sql` | `Users` fragment | Inside Q.8, `CREATE TABLE Users(user_id INT, email VARCHAR(100))`; no key/nullability/unique declaration. | Conflicts with the fuller `users` table in `users_candidates.sql`; case-only name difference may behave differently across MySQL configurations. Do not treat as canonical. |

## Relationships and dependencies

- Confirmed by DDL: `Companies (1) -> (many) Recruiters`; `Recruiters.company_id` is non-null FK to `Companies.company_id`.
- Not enforced in supplied DDL: `jobs.company_id` to `Companies`; `applications.job_id` to `jobs`; `applications.candidate_id` to a candidate; `Job_Seeker.user_id` to `users`; `Resumes.Job_Seeker_ID` to a seeker; any skill-to-seeker relation.
- No one-to-one or many-to-many relation is declared in the submitted DDL. The integer columns or similarly named IDs are not sufficient evidence of an FK.
- `interviews` and `Job_seeking_skills` appear in the DOCX target list but have no CREATE TABLE statement in the supplied files. `Candidates` is named by the DOCX, while the SQL table is `Job_Seeker`.
- The company and recruiter IDs are caller-supplied integers in their DDL. Other IDs use `AUTO_INCREMENT` where explicitly shown. Do not assume consistent ID generation across resources.

## Object examples for the confirmed company tables

Company:

```json
{"company_id":104,"company_name":"Microsoft","location":"Hyderabad","website":"www.microsoft.com","email":"hr@microsoft.com"}
```

Recruiter:

```json
{"recruiter_id":204,"company_id":104,"recruiter_name":"Sneha Kapoor","designation":"HR Executive","email":"sneha@microsoft.com","phone":"9876543213"}
```

Optional SQL columns may return `null`. The DDL does not declare email validation or uniqueness. If an API returns a nested company summary for a recruiter, document it as response expansion rather than a `Recruiters` column.

## Script integration conflicts and quality issues

1. `Skills` is defined twice with incompatible primary keys and columns (`Skill_ID` versus `SkillName`). A combined schema cannot create both under the same table name.
2. `users_candidates.sql` defines `users` with auto-increment ID, required unique email, and credentials; `Job_Portal_MS.sql` has a different, incomplete `Users` definition. MySQL's table-name case sensitivity varies by platform/configuration.
3. The DOCX target mentions `Candidates`, while SQL defines `Job_Seeker`; it also targets `Job_seeking_skills` and `interviews`, for which no DDL was attached.
4. `JOBPORTAL.sql`'s `JobSeekers` appears to store company/position/compensation/work type/status and uses `Company_Name` as PK. Its purpose is unclear and it conflicts semantically with `Job_Seeker`.
5. `JOBPORTAL.sql` contains a malformed-looking multi-row `INSERT INTO JobSeekers VALUES ((...` statement. `jobs_applications.sql` uses `DROP TABLE IF EXIST applications` (missing `S` in `EXISTS`). These scripts were not run; validate/correct them in a safe integration workflow.
6. `Job_Portal_MS.sql` is primarily a query/procedure/view/trigger exercise, not a canonical schema file. It references undefined or inconsistent names including `job_application`, `jobSeekers2`, `job_seeker`, `recruitment_id`, and misspelled `companny_id`; several queries cannot be mapped reliably to the attached DDL.
7. `users_candidates.sql` inserts literal password-like values into `password`; a future API must use secure password hashing and must never return credentials. This observation is not an instruction to alter the supplied SQL.

## API mapping and remaining schema decisions

Frontend routes map to proposed job, application, company, recruiter, candidate, auth, dashboard, and report APIs in `API_ENDPOINTS.md`. Only Companies and Recruiters have a clear API-to-UI field mapping after adapting the frontend. Jobs and Applications have draft DDL but no declared joins. Candidate mapping is provisional. Resumes and Skills do not currently have dedicated frontend workflows. Dashboard/report aggregates should be computed from canonical transactional tables; the current `monthly` mock collection is not defined in the provided schema.

Before implementation, obtain one integrated canonical DDL with exactly ten approved tables (if that remains the project requirement), consistent names, all PK/FK/unique/nullability/delete rules, and the intended relationship cardinalities. Explicitly settle both Skills definitions, Users casing/shape, Job_Seeker versus Candidates/JobSeekers, company/job/application FKs, whether skills are normalized or text, and interview/job-seeking-skill structures. Until then, table count and schema-wide CRUD coverage cannot be certified.
