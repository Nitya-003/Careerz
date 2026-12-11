<div align="center">

<img src="frontend/public/favicon.svg" alt="Careerz logo" width="84" height="84" />

# Careerz

### *Recognize your flair.*

A personal career-discovery workspace - build your profile, track the skills you're growing, and explore roles that actually fit you.

<br />

![React](https://img.shields.io/badge/React-18-2563EB?style=for-the-badge&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-1D4ED8?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-3B82F6?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-3-1E3A8A?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-0F172A?style=for-the-badge&logo=express&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-WAL-2563EB?style=for-the-badge&logo=sqlite&logoColor=white)

[Features](#-features) · [Quick start](#-quick-start) · [Architecture](#-architecture) · [API](#-api-reference) · [Deployment](#-deployment)

</div>

<br />

---

## Features

|  |  |
| :--- | :--- |
| **Career Explorer** | Browse a catalog of roles with match percentages, salary ranges, growth rates and required skills. Search, filter by industry, and sort by match, salary or growth. |
| **Skill Tracker** | Log a current level and a target level (1–10) for every skill. Click a level to record progress and watch the bar fill up. |
| **Profile** | Keep your name, education, experience, skills and interests in one place - all persisted per account. |
| **Saved Roles** | Bookmark careers you love and come back to them any time. |
| **Dashboard** | A time-aware greeting, your top five matches, and at-a-glance stats on roles cataloged, skills tracked and average progress. |
| **Real accounts** | Register and sign in with secure, cookie-based sessions. Every user gets their own private workspace. |

> **No black boxes.** Role suggestions and match percentages come from straightforward skill and industry matching rules - nothing is hidden behind an opaque model.

<br />

## Design

- **Palette:** crisp white surfaces with a brand-blue accent (`#2563EB`) and deep ink text (`#0F172A`)
- **Type:** `Lora` serif for headings, `Inter` for body copy
- **Motion:** gentle fade, slide-up and tab-enter animations
- **Components:** carousel, slide-up cards and modals for career and learning-resource details
- **Icons:** [Lucide](https://lucide.dev)

<br />

## Quick start

**Prerequisites:** [Node.js](https://nodejs.org) 20+ and npm.

```bash
# 1 · Install
npm install

# 2 · Configure
cp .env.example .env        # then set a strong JWT_SECRET

# 3 · Run frontend + API together
npm run dev:all
```

| Service | URL |
| :--- | :--- |
| Frontend (Vite) | http://localhost:5173 |
| API (Express) | http://localhost:3001 |

Prefer separate terminals?

```bash
npm run server   # Express API   → :3001
npm run dev      # Vite frontend → :5173  (proxies /api → :3001)
```

### Environment variables

| Variable | Default | Description |
| :--- | :--- | :--- |
| `JWT_SECRET` | *required* | Signs session cookies. The server **refuses to start** without it. |
| `PORT` | `3001` | API port |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Origin allowed by CORS (with credentials) |
| `DB_PATH` | `./careerz.db` | SQLite file location, created automatically on first run |

> Generate a secret with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

### Scripts

| Command | What it does |
| :--- | :--- |
| `npm run dev:all` | Frontend and API together |
| `npm run dev` | Vite dev server only |
| `npm run server` | Express API only |
| `npm run build` | Production frontend bundle → `./dist` |
| `npm run preview` | Preview the production build |
| `npm run lint` | ESLint across `frontend/` |

<br />

## Architecture

```mermaid
flowchart LR
    subgraph Browser
        UI["React + TypeScript<br/>Tailwind UI"]
    end
    subgraph Server["Express 5 API"]
        MW["helmet · cors · rate-limit<br/>JWT cookie middleware"]
        R["auth · profile<br/>skills · saved-careers"]
        DB[("SQLite<br/>better-sqlite3")]
    end
    UI -- "/api (httpOnly cookie)" --> MW --> R --> DB
```

### Project structure

```text
Careerz/
├── frontend/
│   ├── index.html
│   ├── public/favicon.svg
│   └── src/
│       ├── api.ts                  # Fetch wrapper with credentials + typed ApiError
│       ├── auth/                   # AuthProvider context & useAuth hook
│       ├── components/
│       │   ├── Dashboard.tsx
│       │   ├── Profile.tsx
│       │   ├── CareerExplorer.tsx
│       │   ├── SkillTracker.tsx
│       │   ├── Carousel.tsx
│       │   ├── SlideUpCard.tsx
│       │   ├── auth/Login.tsx
│       │   └── modals/             # CareerModal, ResourceModal
│       ├── data/mockData.ts        # Career catalog
│       └── types/index.ts
├── server/
│   ├── index.js                    # App setup: Helmet, CORS, JSON limits, error handler
│   ├── db.js                       # Schema + every SQL query, in one place
│   ├── middleware/auth.js          # JWT cookie verification
│   └── routes/                     # auth · profile · skills · savedCareers
├── .env.example
└── package.json
```

### Data model

```mermaid
erDiagram
    users ||--o| profiles : has
    users ||--o{ skill_progress : tracks
    users ||--o{ saved_careers : bookmarks
    users {
        int id PK
        text name
        text email UK
        text password_hash
        text created_at
    }
    profiles {
        int user_id PK
        text experience
        text education
        text skills
        text interests
    }
    skill_progress {
        int id PK
        int user_id FK
        text skill
        int current_level
        int target_level
        real progress
    }
    saved_careers {
        int user_id PK
        text career_id PK
    }
```

All child tables cascade on user deletion.

<br />

## API reference

All routes except register, login and logout require a valid session cookie.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Health check |
| `POST` | `/api/auth/register` | Create an account |
| `POST` | `/api/auth/login` | Sign in |
| `POST` | `/api/auth/logout` | Sign out |
| `GET` | `/api/auth/me` | Current user |
| `GET` | `/api/profile` | Fetch profile |
| `PUT` | `/api/profile` | Update profile |
| `GET` | `/api/skills` | List tracked skills |
| `POST` | `/api/skills` | Add a skill |
| `PUT` | `/api/skills/:id` | Update a skill's levels / progress |
| `DELETE` | `/api/skills/:id` | Remove a skill |
| `GET` | `/api/saved-careers` | List saved roles |
| `POST` | `/api/saved-careers` | Save a role |
| `DELETE` | `/api/saved-careers/:careerId` | Unsave a role |

<br />

## Security

- **Passwords** hashed with `bcrypt` (cost 12)
- **Sessions** via `jsonwebtoken` in an `httpOnly`, `sameSite=lax` cookie that lasts 7 days
- **Brute-force protection:** auth routes are limited to 20 attempts per 15 minutes
- **Hardened headers** through `helmet`, with CORS locked to a single configured origin
- **Request bodies** capped at 16 kb; malformed JSON returns a clean `400`
- **Secrets stay out of git:** `.env` and `*.db` files are ignored

<br />

## Deployment

1. **Set secrets.** Provide a strong, unique `JWT_SECRET` in your host's environment.
2. **Use HTTPS.** Set `NODE_ENV=production` so the `careerz_token` cookie gets the `Secure` flag.
3. **Point CORS at your frontend.** Set `CLIENT_ORIGIN` to the deployed origin (or serve `dist/` from the same origin as the API).
4. **Persist the database.** SQLite runs in WAL mode at `DB_PATH` — mount a persistent volume there. All SQL lives in `server/db.js`, so moving to PostgreSQL later means swapping that one module without touching the route handlers.

<br />

---

<div align="center">

Built with care to help people find work that fits. 💙

</div>
