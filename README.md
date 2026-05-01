# Parking Management System

A full-stack parking management system built with **FastAPI** (backend) and **ReactJS + TailwindCSS** (frontend), featuring a clean flat design.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend API | Python FastAPI + SQLAlchemy ORM |
| Database | PostgreSQL + Alembic migrations |
| Auth | JWT (OAuth2 Bearer) |
| Frontend | React 18 + TypeScript + Vite |
| Styling | TailwindCSS (Flat Design) |
| State | Zustand + TanStack Query |
| Forms | React Hook Form + Zod |
| Charts | Recharts |

---

## Project Structure

```
parking-management/
├── backend/
│   ├── app/
│   │   ├── main.py           # FastAPI application entry
│   │   ├── database.py       # SQLAlchemy setup
│   │   ├── core/             # Config + JWT security
│   │   ├── models/           # SQLAlchemy ORM models
│   │   ├── schemas/          # Pydantic v2 schemas
│   │   ├── routers/          # API route handlers
│   │   └── services/         # Business logic
│   ├── alembic/              # Database migrations
│   ├── requirements.txt
│   └── .env
├── frontend/
│   └── src/
│       ├── api/              # Axios API modules
│       ├── components/
│       │   ├── ui/           # Flat design UI components
│       │   ├── layout/       # Sidebar, Navbar, PageWrapper
│       │   └── charts/       # Recharts wrappers
│       ├── pages/            # All page components
│       ├── store/            # Zustand stores
│       ├── hooks/            # Custom React hooks
│       ├── types/            # TypeScript interfaces
│       └── utils/            # Formatters / helpers
├── docker-compose.yml
└── scripts/seed.sh
```

---

## Quick Start

### Option 1 — Docker (Recommended)

```bash
docker-compose up --build
```

- Frontend: http://localhost:5173  
- Backend API: http://localhost:8000  
- API Docs: http://localhost:8000/docs

### Option 2 — Manual Setup

**Prerequisites:** Python 3.12+, Node 20+, PostgreSQL 15+

#### Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your DATABASE_URL

# Run migrations
alembic upgrade head

# Seed admin user
bash ../scripts/seed.sh

# Start server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

#### Frontend

```bash
cd frontend

npm install
npm run dev
```

---

## Default Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@example.com | admin123 |

---

## API Endpoints

| Module | Endpoints |
|--------|-----------|
| Auth | POST /auth/login, /auth/register, /auth/refresh |
| Vehicles | GET/POST /vehicles, GET/PUT/DELETE /vehicles/{id} |
| Parking Lots | GET/POST /lots, GET/PUT/DELETE /lots/{id} |
| Parking Spots | GET/POST /spots, PATCH /spots/{id}/status |
| Sessions | GET /sessions, POST /sessions/enter, PATCH /sessions/{id}/exit |
| Citations | GET/POST /citations, PATCH /citations/{id}/status, POST /citations/{id}/appeal |
| Permits | GET/POST /permits, DELETE /permits/{id} |
| Payments | POST /payments, GET /payments/history |
| Reports | GET /reports/occupancy, /reports/revenue, /reports/citations |

Full interactive docs available at: **http://localhost:8000/docs**

---

## Features

### Backend
- JWT authentication with access + refresh tokens
- Role-based access control (Admin, Officer, Driver)
- Paginated list endpoints
- Global exception handling middleware
- Alembic database migrations
- Automatic fee calculation on session exit

### Frontend
- Flat design system (no shadows/gradients)
- Dark mode support
- Responsive layout
- Real-time spot grid visualization
- Color-coded parking spot grid (Green/Red/Yellow/Gray)
- Interactive charts (Recharts)
- Loading skeletons on all tables
- Toast notifications
- Confirmation dialogs for destructive actions
- Appeal workflow for citations
- CSV export for reports
- 404 and Error Boundary pages

---

## Design System

| Token | Value |
|-------|-------|
| Primary | `bg-blue-600 text-white` |
| Success | `bg-green-500 text-white` |
| Warning | `bg-yellow-400 text-black` |
| Danger | `bg-red-500 text-white` |
| Neutral | `bg-gray-200 text-gray-800` |
| Dark | `bg-gray-900 text-white` |

No shadows. No gradients. Bold colors. Clean geometry.
