# HireFlow job portal

HireFlow is a frontend-only React job portal demo. It includes a public landing page, local demo login/signup, and dashboard pages for jobs, companies, candidates, recruiters, and applications. Login and signup open the dashboard using bundled sample data; no backend or environment configuration is required.

Routes: `/` landing, `/login`, `/signup`, `/dashboard`, `/jobs`, `/companies`, `/candidates`, `/recruiters`, `/applications`, `/reports`, and `/settings`.

Demo user profiles and the active session are stored in the browser. Dashboard interactions and sample records are for demonstration and do not sync to a server.

## Run locally

Requires Node.js 20.19+ or 22.12+ and npm.

```powershell
Copy-Item .env.example .env.local
npm.cmd ci
npm.cmd run dev
```

Open the local URL printed by Vite (usually http://localhost:5173).

Build for production with `npm.cmd run build`; use `npm.cmd run preview` to preview the generated static site.