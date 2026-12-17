# QRify

> Production-ready QR code generator — React + Vite frontend, Node.js + Express + Prisma + PostgreSQL backend.

## Project Structure

```
qr/
├── frontend/    # React + Vite (Vercel)
├── backend/     # Node.js + Express + Prisma (Render)
└── render.yaml  # Render Blueprint (API + Managed PostgreSQL)
```

## Quick Start (Development)

### Prerequisites
- Node.js ≥ 18
- PostgreSQL running locally (or a cloud PostgreSQL connection string)

### Backend

```bash
cd backend
npm install
# Copy and fill in .env
cp .env.example .env

# Generate Prisma client & push schema
npx prisma generate
npx prisma db push

# Run tests
npm test

# Start dev server
npm run dev
```

Backend runs at `http://localhost:4000` (health check at `/health` and `/api/health`).

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173` (Vite proxies `/api` to `http://localhost:4000`).

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Strong random secret (≥ 64 hex chars) |
| `JWT_EXPIRES_IN` | Token lifetime (default: `7d`) |
| `PORT` | Server port (default: `4000`) |
| `NODE_ENV` | `development` or `production` |
| `ALLOWED_ORIGINS` | Comma-separated CORS origins |

### Frontend (`frontend/.env.production`)

| Variable | Description |
|---|---|
| `VITE_API_URL` | Full backend API URL, e.g. `https://api.qrify.in/api` |

---

## Deployment Architecture

### 1. Database → Managed PostgreSQL (Render / Neon / Supabase)
- Provision a managed PostgreSQL database and copy its SSL connection string into `DATABASE_URL`.

### 2. Backend → Render
- Use `render.yaml` Blueprint or create a **Web Service** rooted at `backend/`:
  - **Build Command**: `npm install && npx prisma generate`
  - **Start Command**: `npx prisma migrate deploy && npm start`
  - **Health Check Path**: `/health`
- Set `NODE_ENV=production`, `JWT_SECRET` (strong random), `DATABASE_URL`, and `ALLOWED_ORIGINS=https://qrify.in,https://www.qrify.in`.

### 3. Frontend → Vercel
- Import repo on Vercel with **Root Directory** set to `frontend`.
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- Set `VITE_API_URL=https://api.qrify.in/api` (recommended custom API subdomain so cookies share the parent site and HTTPS is automatic).

### 4. Custom Domain, DNS & SEO
- Point apex (`qrify.in`) & `www.qrify.in` DNS records to Vercel; point `api.qrify.in` CNAME to your Render service.
- Both Vercel and Render provision automatic TLS/HTTPS certificates.
- Add your Google Search Console verification token in `frontend/index.html` (`google-site-verification` meta tag) and submit `https://qrify.in/sitemap.xml`.

---

## API Reference

### Auth
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | — | Register new user |
| POST | `/api/auth/login` | — | Login |
| POST | `/api/auth/logout` | — | Logout (clears cookie) |
| GET | `/api/auth/me` | ✓ | Current authenticated user |

### QR Codes
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/qr/generate` | Optional | Generate PNG QR code (saves if signed in) |
| GET | `/api/qr/history` | ✓ | Paginated QR history |
| DELETE | `/api/qr/:id` | ✓ | Delete user-owned QR code |

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, CSS Modules, `react-helmet-async` |
| Backend | Node.js, Express.js, Helmet, `express-rate-limit`, `express-validator` |
| Database | PostgreSQL via Prisma ORM |
| Auth | JWT (`httpOnly` cookie + Bearer support) + `bcryptjs` |
| QR Generation | `qrcode` |
| Deployment | Vercel (frontend) + Render (backend + PostgreSQL) |
