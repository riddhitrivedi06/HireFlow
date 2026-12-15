# HireFlow – Smart Job Portal Management System

HireFlow is a modern job portal management platform built to connect job seekers, recruiters, and companies through a unified application.

## Features

- Modern, responsive dashboard and landing page.
- Google Sign-In authentication.
- User login and registration.
- Job listings and management.
- Company and candidate management.
- Recruiter dashboard.
- Application tracking.
- Reports and settings.
- Backend API integration.

## Technology Stack

**Frontend**
- React.js
- Vite
- JavaScript
- CSS

**Backend**
- Node.js
- Express.js
- REST APIs

**Authentication**
- Google OAuth / Google Sign-In

## Project Structure

- `src/` – React frontend
- `src/components/` – Reusable components
- `src/context/` – Authentication context
- `src/services/` – API and authentication services
- `backend/` – Backend application
- `API_ENDPOINTS.md` – API documentation
- `AUTH.md` – Authentication documentation

## Getting Started

### 1. Install frontend dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env.local` file using `.env.example` and configure the required variables.

### 3. Start the frontend

```bash
npm run dev
```

### 4. Start the backend

Navigate to the backend directory:

```bash
cd backend
npm install
npm start
```

Configure the backend environment variables using `backend/.env.example`.

## Documentation

Refer to the following files for additional details:

- `API_ENDPOINTS.md`
- `API_REQUIREMENTS.md`
- `API_SCHEMA_MAPPING.md`
- `AUTH.md`
- `deployment.md`

## Deployment

Frontend deployment is supported through Vercel. Backend deployment requires a separately configured hosting environment.

---

Developed as a Job Portal Management System academic project.