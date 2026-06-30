# RBAC Enterprise Dashboard

A production-ready Full Stack Role-Based Access Control (RBAC) application with enterprise architecture.

## Tech Stack

### Backend
- **NestJS** — Progressive Node.js framework
- **TypeScript** — Type-safe development
- **PostgreSQL** — Relational database
- **Prisma ORM** — Type-safe database access
- **JWT** — Access & Refresh token authentication
- **Swagger** — API documentation
- **Jest** — Unit testing

### Frontend
- **Next.js 15** — React framework with App Router
- **TypeScript** — Type-safe development
- **Tailwind CSS** — Utility-first CSS
- **React Query (TanStack Query)** — Server state management
- **Zustand** — Client state management
- **React Hook Form + Zod** — Form handling & validation
- **Recharts** — Dashboard charts
- **Lucide Icons** — Beautiful icons

## Features

- 🔐 **JWT Authentication** — Access tokens (15m) + Refresh tokens (7d) with rotation
- 🛡️ **RBAC** — Admin, Manager, Member roles with granular permissions
- 👥 **Member Management** — Full CRUD with pagination, search, sorting
- 📊 **Dashboard** — Stats cards, pie chart, line chart, recent activity
- 📝 **Audit Logging** — Track all user actions
- 🎨 **Dark Mode** — Premium dark theme with glassmorphism
- 📱 **Responsive** — Mobile-first design
- 🔒 **Security** — Helmet, CORS, Rate Limiting, Input Validation
- 📚 **Swagger** — Complete API documentation

## RBAC Matrix

| Permission      | Admin | Manager | Member |
|----------------|-------|---------|--------|
| View Dashboard | ✅    | ✅      | ❌     |
| View Members   | ✅    | ✅      | ❌     |
| Create Members | ✅    | ✅      | ❌     |
| Edit Members   | ✅    | ✅      | ❌     |
| Delete Members | ✅    | ❌      | ❌     |
| View Profile   | ✅    | ✅      | ✅     |

## Prerequisites

- Node.js 18+
- PostgreSQL 14+ (or Docker)
- npm or yarn

## Quick Start

### 1. Clone & Install

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Database Setup

**Option A: Docker (Recommended)**
```bash
# From the root directory
docker-compose up -d postgres
```

**Option B: Local PostgreSQL**
Create a database named `rbac_enterprise` and update the `DATABASE_URL` in `backend/.env`.

### 3. Environment Configuration

```bash
# Backend
cp backend/.env.example backend/.env
# Edit backend/.env with your database credentials

# Frontend
cp frontend/.env.example frontend/.env.local
```

### 4. Database Migration & Seed

```bash
cd backend
npx prisma migrate dev --name init
npx prisma db seed
```

### 5. Start Development Servers

```bash
# Terminal 1 — Backend (port 3001)
cd backend
npm run start:dev

# Terminal 2 — Frontend (port 3000)
cd frontend
npm run dev
```

### 6. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001/api
- **Swagger Docs**: http://localhost:3001/api/docs

## Demo Credentials

| Role    | Email             | Password    |
|---------|-------------------|-------------|
| Admin   | admin@rbac.com    | Admin@123   |
| Manager | manager@rbac.com  | Manager@123 |
| Member  | alice@rbac.com    | Member@123  |

## API Endpoints

### Auth
- `POST /api/auth/register` — Register new user
- `POST /api/auth/login` — Login
- `POST /api/auth/refresh` — Refresh access token
- `POST /api/auth/logout` — Logout
- `GET  /api/auth/profile` — Get current user profile

### Members
- `GET    /api/members` — List members (paginated)
- `GET    /api/members/:id` — Get member by ID
- `POST   /api/members` — Create member
- `PUT    /api/members/:id` — Update member
- `DELETE /api/members/:id` — Delete member (Admin only)

### Dashboard
- `GET /api/dashboard/stats` — Dashboard statistics
- `GET /api/dashboard/role-distribution` — Role distribution chart data
- `GET /api/dashboard/user-growth` — User growth chart data
- `GET /api/dashboard/recent-activity` — Recent audit logs

### Audit
- `GET /api/audit` — Audit logs (Admin only)

## Running Tests

```bash
cd backend
npm test
```

## Docker Deployment

```bash
# Build and run all services
docker-compose up --build

# Run in background
docker-compose up -d --build
```

## Project Structure

```
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   └── src/
│       ├── auth/          # Authentication module
│       ├── users/         # Users module
│       ├── members/       # Member CRUD module
│       ├── dashboard/     # Dashboard analytics
│       ├── audit/         # Audit logging
│       ├── prisma/        # Prisma service
│       ├── common/        # Guards, decorators, filters, DTOs
│       ├── app.module.ts
│       └── main.ts
├── frontend/
│   ├── app/               # Next.js App Router pages
│   ├── components/        # UI & layout components
│   ├── services/          # API service layer
│   ├── store/             # Zustand state management
│   ├── types/             # TypeScript types
│   ├── lib/               # Utilities & validations
│   ├── providers/         # React Query & Toast providers
│   └── middleware.ts
├── docker-compose.yml
└── README.md
```

## License

MIT
