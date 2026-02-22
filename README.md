# TaskManager Notion-Style App

A full-stack Notion-like task manager + notes app.

## Tech stack
- **Backend:** Node.js + Express + PostgreSQL + JWT auth
- **Frontend:** React + Vite
- **Database:** PostgreSQL

## Project structure

```
TaskManager/
├── backend/
│   ├── package.json
│   ├── .env.example
│   ├── sql/
│   │   └── schema.sql
│   └── src/
│       ├── server.js
│       ├── config/
│       │   ├── db.js
│       │   └── env.js
│       ├── middleware/
│       │   └── auth.js
│       ├── routes/
│       │   ├── authRoutes.js
│       │   ├── workspaceRoutes.js
│       │   ├── projectRoutes.js
│       │   ├── pageRoutes.js
│       │   └── taskRoutes.js
│       └── utils/
│           ├── auth.js
│           └── initDb.js
├── frontend/
│   ├── package.json
│   ├── .env.example
│   ├── index.html
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── main.jsx
│       ├── api/
│       │   └── client.js
│       ├── context/
│       │   └── AuthContext.jsx
│       ├── components/
│       │   ├── Sidebar.jsx
│       │   ├── PageEditor.jsx
│       │   └── TasksView.jsx
│       ├── pages/
│       │   ├── LoginPage.jsx
│       │   ├── SignupPage.jsx
│       │   └── DashboardPage.jsx
│       └── styles/
│           └── app.css
├── docker-compose.yml
└── package.json
```

## Prerequisites
- Node.js 20+
- npm 10+
- Docker Desktop (recommended) **or** a local PostgreSQL instance

---

## Quick start (recommended)

### 1) Start PostgreSQL with Docker
```bash
docker compose up -d db
```

### 2) Install dependencies
```bash
npm run install:all
```

### 3) Create env files
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

### 4) Initialize database schema
```bash
npm run db:init
```

### 5) Run backend and frontend in separate terminals
Terminal A:
```bash
npm run dev:backend
```

Terminal B:
```bash
npm run dev:frontend
```

### 6) Open the app
- Frontend: `http://localhost:5173`
- Backend health check: `http://localhost:4000/api/health`

---

## Windows PowerShell equivalents

If `cp` does not work in PowerShell, use:
```powershell
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

If Docker is not installed, install PostgreSQL locally and ensure this URL works in `backend/.env`:
```env
DATABASE_URL=postgres://postgres:postgres@localhost:5432/taskmanager
```

---

## Manual (without Docker)

1. Create a PostgreSQL database named `taskmanager`.
2. Copy env files.
3. Run:
```bash
npm run install:all
npm run db:init
npm run dev:backend
npm run dev:frontend
```

---

## API overview

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET|POST /api/workspaces`
- `GET /api/projects/workspace/:workspaceId`
- `POST /api/projects`
- `GET /api/pages/project/:projectId`
- `POST /api/pages`
- `GET /api/pages/:pageId`
- `POST /api/pages/:pageId/blocks`
- `PUT /api/pages/blocks/:blockId`
- `PUT /api/pages/:pageId/reorder`
- `GET /api/tasks/workspace/:workspaceId`
- `POST /api/tasks`
- `PUT /api/tasks/:taskId`

## Common issues

- **`npm install` fails with 403/registry errors:** check VPN/proxy/corporate npm registry settings.
- **`ECONNREFUSED 127.0.0.1:5432`:** PostgreSQL is not running; run `docker compose up -d db`.
- **CORS errors in browser:** ensure backend `CLIENT_URL` is `http://localhost:5173`.

## Publish this project to GitHub

If this folder is not connected to a remote yet, run:

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

If a remote already exists, just push your current branch:

```bash
git push origin HEAD
```

