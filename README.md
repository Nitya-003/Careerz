# Careerz — Recognize Your Flair

Careerz is a personal career discovery and skill-tracking web application. It combines a React + TypeScript frontend with an Express + SQLite backend so each user has an authenticated workspace with persistent profile details, tracked skills, and saved roles.

Role recommendations and match percentages use straightforward skill and industry matching rules rather than black-box AI.

---

## Tech Stack

### Frontend (`frontend/`)
- **React 18** + **TypeScript**
- **Vite 8** (with `/api` dev proxy to Express)
- **Tailwind CSS 3** (`Lora` serif headings, `Inter` sans-serif body, white & brand-blue theme)
- **Lucide React** icons

### Backend (`server/`)
- **Node.js** + **Express 5**
- **better-sqlite3** (`careerz.db` initialized automatically on first run; all SQL isolated in `server/db.js`)
- **bcrypt** (cost 12 password hashing) + **jsonwebtoken** (`httpOnly`, `sameSite=lax` 7-day session cookies)
- **helmet**, **cors**, **cookie-parser**, **express-rate-limit**, **dotenv**

---

## Project Structure

```text
Careerz/
├── frontend/
│   ├── index.html
│   ├── public/favicon.svg
│   ├── src/
│   │   ├── api.ts                 # Fetch wrapper with credentials & typed ApiError
│   │   ├── auth/                  # AuthProvider context & useAuth hook
│   │   ├── components/            # Dashboard, Profile, CareerExplorer, SkillTracker, Carousel, SlideUpCard
│   │   │   ├── auth/Login.tsx
│   │   │   └── modals/            # CareerModal, ResourceModal
│   │   ├── data/mockData.ts
│   │   └── types/index.ts
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── eslint.config.js
│   ├── tsconfig.json
│   └── vite.config.ts
├── server/
│   ├── index.js                   # Express app, Helmet/CORS/rate-limit setup
│   ├── db.js                      # Single SQLite schema & query module
│   ├── middleware/auth.js         # JWT cookie verification middleware
│   └── routes/                    # auth.js, profile.js, skills.js, savedCareers.js
├── .env.example
└── package.json
```

---

## Getting Started

### Prerequisites
- **Node.js** (v20+ recommended; verified on v24.18.0)
- **npm**

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
Copy `.env.example` to `.env` and set a strong random `JWT_SECRET`:
```bash
cp .env.example .env
```

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3001` | Express API listening port |
| `JWT_SECRET` | *(required)* | Secret used to sign 7-day JWT session cookies (server fails fast if unset) |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Allowed frontend origin for CORS with credentials |
| `DB_PATH` | `./careerz.db` | Path to the SQLite database file |

### 3. Run the app
Start both the Vite frontend (`http://localhost:5173`) and the Express API (`http://localhost:3001`) together:
```bash
npm run dev:all
```

Or run them separately:
```bash
npm run server   # Express API on :3001
npm run dev      # Vite dev server on :5173 (proxies /api -> :3001)
```

### Other Scripts
```bash
npm run build    # Build production frontend bundle into ./dist
npm run lint     # Run ESLint across frontend/
npm run preview  # Preview the production frontend build
```

---

## Deployment Notes

- **Environment & Secrets:** Never commit `.env` or `*.db` files (both are in `.gitignore`). Set a strong, unique `JWT_SECRET` in your hosting environment.
- **HTTPS & Cookies:** Set `NODE_ENV=production` when deploying behind HTTPS so the `careerz_token` cookie automatically enables the `Secure` flag (`httpOnly`, `sameSite=lax`, 7-day expiry).
- **CORS:** Set `CLIENT_ORIGIN` to your deployed frontend origin (or serve `dist/` directly from the same origin as the API).
- **Database Persistence:** SQLite writes to `DB_PATH` (with WAL mode enabled). Mount a persistent disk/volume at that path in container environments, or swap the data-access functions in `server/db.js` to PostgreSQL without modifying route handlers.
