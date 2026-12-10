# HireFlow deployment guide

## Project overview

HireFlow is a static React dashboard for managing jobs, companies, candidates, recruiters, and applications. It currently has no authentication provider, database, server routes, or deployed API. Its demo actions run in the browser and do not persist to a server.

The public landing page is `/`, the frontend-only account pages are `/login` and `/signup`, and the existing hiring dashboard lives at `/dashboard`. Existing workspace pages remain available at `/jobs`, `/companies`, `/candidates`, `/recruiters`, `/applications`, `/reports`, and `/settings`.

## Technology stack and requirements

- React / React DOM 19.3.1, Vite 8.4.1, `@vitejs/plugin-react` 6.3.1
- JavaScript ES modules, CSS, Recharts 3.11.3, Lucide React 0.468.0
- npm with `package-lock.json` lockfile version 3
- Use Node.js 22.12+ (or 20.19+) and npm 10+

Versions above come from the lockfile. `npm run dev`, `npm run build`, and `npm run preview` are configured. There are no lint, type-check, or automated test scripts.

## Folder structure

```text
src/components/  Shared layout, widgets, and charts
src/config/      Public API and seed configuration
src/data/        Sample records
src/pages/       Dashboard pages
src/services/    API request and data helpers
src/App.jsx      Client-side routes and app shell
src/main.jsx     React entry point
src/styles.css   Responsive styles
index.html       Vite entry point
vercel.json      SPA route rewrite
```

## Install and run locally

In PowerShell from the repository root:

```powershell
npm.cmd ci
npm.cmd run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). To check a production build locally:

```powershell
npm.cmd run build
npm.cmd run preview
```

Build output goes to `dist/`.

## Environment variables

Copy `.env.example` to `.env.local` for local settings. All `VITE_` values are embedded in browser code and must be public. Never put private API keys, passwords, database credentials, or server tokens in them.

| Variable | Meaning | Example |
| --- | --- | --- |
| `VITE_ENABLE_SEED_DATA` | `true` uses sample lists; `false` suppresses them | `true` |
| `VITE_API_BASE_URL` | Public API base URL | `https://api.example.com/api` |
| `VITE_API_TIMEOUT_MS` | Request timeout | `10000` |

Vite loads these at build time. Restart the dev server or rebuild after changes.

## Seed mode and API integration

Seed data is on unless `VITE_ENABLE_SEED_DATA=false`. Samples are stored in `src/data/mockData.js`. Backend mode suppresses sample rows. `src/config/api.js` centralizes endpoint paths, and `src/services/apiClient.js` supports JSON and multipart requests, bearer headers through an in-memory token setter, request timeouts, and user-friendly network/HTTP errors. `src/services/dataService.js` is the shared collection access helper.

Expected collection paths are `/jobs`, `/companies`, `/candidates`, `/recruiters`, and `/applications`, relative to the configured base URL. Their JSON responses should match the corresponding sample array shapes. **The current pages do not yet call `getCollection` or persist CRUD actions.** Connect page state to the service and add real backend authentication/authorization before using a production API. Backend mode currently shows empty data until this is wired; it does not simulate persistence.

## Production build and Vercel project setup

Vercel detects Vite automatically. Use the repository root, build command `npm run build`, and output directory `dist`. `vercel.json` rewrites nested browser paths to `index.html` for direct loads and refreshes.

1. Create an empty GitHub repository.
2. Check `git status` and ensure `.env` files are not staged. `.gitignore` excludes them and keeps `.env.example` tracked.
3. If this directory is not already a Git repository, initialize it and commit:

   ```powershell
   git init -b main
   git add .
   git commit -m "Prepare HireFlow for deployment"
   ```

4. Add the GitHub URL and push the main branch:

   ```powershell
   git remote add origin https://github.com/YOUR-ACCOUNT/YOUR-REPOSITORY.git
   git push -u origin main
   ```

   This workspace already has `.git`; inspect its existing remote and branch rather than initializing or adding a duplicate remote.

5. In Vercel choose **Add New â†’ Project**, connect GitHub, and import the repository.
6. Confirm Vite preset, root directory, build command `npm run build`, and output directory `dist`.
7. Add production environment variables in Vercel settings. Use `VITE_ENABLE_SEED_DATA=true` for a demo, or `false` for backend mode. Configure a public HTTPS `VITE_API_BASE_URL` only when an API exists. Never add private credentials.
8. Deploy. Open the deployment and check all sidebar pages, search/filters, modal open/close, nested URL refresh, and browser console. When API integration exists, configure backend CORS to allow the Vercel origin.

## Preview deployments, updates, and redeploys

Push to another branch for a Vercel preview deployment. Review it, then merge to the connected production branch (normally `main`) for production. Future updates use:

```powershell
git add .
git commit -m "Update frontend functionality"
git push origin main
```

Vercel automatically builds and deploys after the production branch push. If you change Vercel environment values, redeploy because Vite embeds them at build time.

## Domain, rollback, and troubleshooting

- **Custom domain:** Vercel project **Settings â†’ Domains**; add the domain and apply the DNS records Vercel provides. Wait for verification/TLS, then test it.
- **Rollback:** Vercel **Deployments** â†’ select a known-good deployment â†’ promote/rollback. Revert the related Git commit if the source should also be reverted.
- **Build error:** use Node.js 22.12+, run `npm.cmd ci`, then `npm.cmd run build`.
- **Nested URL 404:** verify root `vercel.json` is committed and deployed.
- **Backend failure:** check base URL, HTTPS, endpoint shape, server availability, and CORS configuration.
- **Blank page:** inspect Vercel build logs and browser console for failed imports/runtime errors.
- **PowerShell script policy:** use `npm.cmd` commands.

## Future backend and production maintenance

Deploy the backend separately, configure its public API URL and CORS origin, connect collection loading to pages, implement real CRUD flows and authentication, then test API errors and empty responses. Do not expose server secrets through Vite variables. Before releases, run `npm ci` and `npm run build`, review dependency upgrades and advisories, confirm environment variables, and inspect Vercel logs. The npm audit endpoint was unavailable during this audit, so dependency vulnerability status is unverified.

