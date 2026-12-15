# HireFlow deployment guide

## Architecture

HireFlow has a Vite/React frontend and a separate Express API. The frontend is deployed as a static Vercel site. The API must run on a Node host that supports a persistent process; it is not part of Vercel’s static frontend build.

The current Express API stores users, sessions, and collections in a local JSON file. This is suitable for local development only. For production or multiple users, configure a managed database or persistent disk before deploying the API.

## Local development

Requirements: Node.js 20.19+ or 22.12+, and npm.

1. Copy backend configuration and set a private JWT secret:

   ```powershell
   Copy-Item backend/.env.example backend/.env
   node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
   ```

   Put the generated value in `backend/.env` as `JWT_SECRET`.

2. Start the API in one terminal:

   ```powershell
   cd backend
   npm.cmd ci
   npm.cmd run dev
   ```

   Health check: `http://localhost:5000/api/health`.

3. In another terminal at the project root, configure and start Vite:

   ```powershell
   Copy-Item .env.example .env.local
   npm.cmd ci
   npm.cmd run dev
   ```

   The frontend uses `http://localhost:5000/api` by default.

## Configuration

Frontend `.env.local` variables:

| Name | Description |
| --- | --- |
| `VITE_ENABLE_SEED_DATA` | `true` selects local demo auth and bundled sample records; `false` uses the API |
| `VITE_API_BASE_URL` | Base URL of the Express API, including `/api` |
| `VITE_API_TIMEOUT_MS` | Request timeout in milliseconds |

Backend `backend/.env` variables:

| Name | Description |
| --- | --- |
| `PORT` | API port (defaults to `5000`) |
| `JWT_SECRET` | Private signing secret, required in production |
| `CORS_ORIGIN` | Allowed frontend origins, comma-separated |
| `DATA_FILE` | Optional absolute path to the JSON data file |

Never place `JWT_SECRET` or database credentials in a `VITE_` variable. `.env` and `.env.local` are ignored by Git.

## API surface

- `POST /api/auth/signup`, `POST /api/auth/login`
- `GET /api/auth/me`, `POST /api/auth/logout`
- `GET /api/health`
- Protected collection routes: `GET/POST /api/{jobs|companies|candidates|recruiters|applications|monthly}` and `PATCH/DELETE /api/:collection/:id`

Passwords are hashed using Node’s `scrypt`. The API issues signed bearer tokens and stores active sessions so logout revokes a session. Authorization is currently authenticated-user level; role-specific permissions are not implemented.

## Deploy the API

Deploy the `backend/` folder to a persistent Node service such as a container or a Node application host. Configure:

- `NODE_ENV=production`
- A randomly generated `JWT_SECRET`
- `CORS_ORIGIN` with the exact deployed Vercel domain(s)
- `DATA_FILE` on a persistent mounted disk, or replace the JSON store with a managed database

The JSON file store is not suitable for ephemeral serverless filesystems, concurrent multi-instance writes, or production user data. Move to a database before using this deployment for real accounts.

## Deploy the frontend to Vercel

1. Import the repository and choose the project root.
2. Use build command `npm run build` and output directory `dist`.
3. Set Vercel environment variables:

   ```text
   VITE_ENABLE_SEED_DATA=false
   VITE_API_BASE_URL=https://YOUR-API-HOST/api
   VITE_API_TIMEOUT_MS=10000
   ```

4. Deploy, then verify the landing page, signup, login, logout, direct dashboard routes, and browser console.

The backend’s `CORS_ORIGIN` must include the Vercel site origin. Vite embeds `VITE_` settings at build time; redeploy after changing them.

## Seed/demo mode

Set `VITE_ENABLE_SEED_DATA=true` to use browser-local demo auth and the bundled arrays in `src/data/mockData.js`. No API is called in this mode. Changes stay local to the browser and reset on reload unless specifically persisted by the demo page.

Set it to `false` for API mode. The backend begins with empty collections, so lists remain empty until records are added through the API or the configured data store.

## Troubleshooting

- **Could not reach the backend:** check that the API is running and `VITE_API_BASE_URL` includes `/api`.
- **CORS error:** add the exact frontend origin to backend `CORS_ORIGIN`, restart the API, and reload the frontend.
- **401 after refresh:** log in again; the token may have expired or the server store may have been reset.
- **Dashboard lists are empty:** API mode does not load frontend seed records. Add records to the backend or enable seed mode.
- **Vercel nested route 404:** confirm `vercel.json` is committed and its SPA rewrite is deployed.
- **Build fails:** run `npm.cmd ci` in the project root and `npm.cmd run build`.

