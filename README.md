HireFlow — Job Portal

HireFlow is a responsive job portal demo built with React. It brings job discovery, candidate profiles, recruiter tools, applications, and hiring analytics together in one interface.

The project runs entirely in the browser: authentication uses local demo profiles, and the dashboard is populated with bundled sample data. No backend or environment variables are required.

## Features

- Animated, responsive landing page with a guided job-search flow
- Demo sign-up and sign-in that open the dashboard
- Dashboard overview with sample hiring metrics and charts
- Jobs, companies, candidates, recruiters, applications, reports, and settings pages
- Search, filters, responsive navigation, and interactive UI elements
- Reduced-motion support for page animations

## Tech stack

- React 19
- Vite 8
- Recharts
- Lucide React icons
- CSS

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Run locally

In PowerShell, from the project folder:

```powershell
npm.cmd ci
npm.cmd run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

## Demo sign-in

Create an account from `/signup` with a name, valid email, password of at least eight characters, matching confirmation, and accepted terms. Successful sign-up opens the dashboard. You can also log in with any valid email and non-empty password.

The browser stores the demo profile and session locally. The app does not verify credentials with a server, and dashboard changes do not sync across devices. Clearing the browser’s site data clears the local demo session and profiles.

## Pages

| Path | Page |
| --- | --- |
| `/` | Landing page |
| `/login` | Demo sign-in |
| `/signup` | Demo account creation |
| `/dashboard` | Overview and analytics |
| `/jobs` | Job listings |
| `/companies` | Company directory |
| `/candidates` | Candidate profiles |
| `/recruiters` | Recruiter directory |
| `/applications` | Application pipeline |
| `/reports` | Hiring reports |
| `/settings` | Profile and preferences |

## Sample data

Dashboard records are defined in [`src/data/mockData.js`](src/data/mockData.js). The landing-page statistics use these sample records and are labeled as demo data.

## Build and preview

Create a production build and serve it locally:

```powershell
npm.cmd run build
npm.cmd run preview
```

The build output is written to `dist/`.

## Deploy to Vercel

Import the repository into Vercel and use the Vite defaults:

- Build command: `npm run build`
- Output directory: `dist`
- Environment variables: none required

The included `vercel.json` provides SPA rewrites for nested routes.

## Project structure

```text
src/
  components/  Shared logo, navigation, and UI widgets
  context/     Browser-local demo authentication
  data/        Sample dashboard records
  pages/       Landing, authentication, and dashboard pages
  App.jsx      Routes and application shell
  main.jsx     React entry point
  styles.css   Application and responsive styles
```
