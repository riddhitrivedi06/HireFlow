# HireFlow deployment guide

## Project overview

HireFlow is a frontend-only React application. Login and signup use local browser demo sessions, and dashboard pages use the sample records bundled in `src/data/mockData.js`. It does not require a backend, database, or environment variables.

Routes include `/`, `/login`, `/signup`, `/dashboard`, `/jobs`, `/companies`, `/candidates`, `/recruiters`, `/applications`, `/reports`, and `/settings`.

## Technology and requirements

- React / React DOM 19, Vite 8, Recharts, and Lucide React
- Node.js 22.12+ (or 20.19+) and npm 10+
- `npm run dev`, `npm run build`, and `npm run preview`

## Run locally

```powershell
npm.cmd ci
npm.cmd run dev
```

Vite prints the local URL. To build and preview the static app:

```powershell
npm.cmd run build
npm.cmd run preview
```

## Demo authentication and data

Signup creates a browser-local demo profile and opens the dashboard. Login accepts a valid email and non-empty password and opens the dashboard; saved profile names and roles are reused when available. The session is stored in local browser storage. Dashboard pages use bundled sample records. Clearing this site's browser storage clears the demo session and profiles.

This is presentation/demo behavior. It does not provide server-side identity verification or persist dashboard edits to a shared database.

## Deploy to Vercel

Vercel detects Vite automatically. Use the repository root, build command `npm run build`, and output directory `dist`. `vercel.json` rewrites nested routes to `index.html` so direct route loads and refreshes work. No Vercel environment variables are required.

1. Connect the repository to a Vercel project.
2. Confirm the Vite preset, root directory, build command, and output directory.
3. Deploy, then check the landing page, signup, login, dashboard routes, and browser console.

Vercel preview deployments are created for branches; merge to the production branch to publish an update.

## Troubleshooting

- **Build error:** use Node.js 22.12+ and run `npm.cmd ci` followed by `npm.cmd run build`.
- **Nested route 404:** confirm `vercel.json` is committed and deployed.
- **Dashboard returns to login:** sign in again; demo sessions are stored per browser.
- **Blank page:** inspect the browser console and Vercel build logs.

