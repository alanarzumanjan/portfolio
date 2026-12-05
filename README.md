# Personal Portfolio — Fullstack Developer Website

My personal portfolio: projects with case studies, reviews with emoji reactions, a contact form and an admin panel to edit everything without touching the code.

**Live:** https://alanwebportfolio.netlify.app · **API docs:** `/docs` on the backend

---

## Stack

| Part | Technologies |
|---|---|
| Frontend | React 19, React Router 7, Vite, Tailwind CSS, react-markdown |
| Backend | ASP.NET Core 9 Web API, Entity Framework Core, PostgreSQL (Npgsql) |
| Auth | JWT in `httpOnly` cookie + CSRF header |
| Security | Built-in rate limiting, honeypot, Cloudflare Turnstile |
| Email | Resend (fallback: SMTP) |
| Docs | OpenAPI + ReDoc |
| Tests | xUnit + `WebApplicationFactory` on a real PostgreSQL |
| Infra | Docker Compose, GitHub Actions, Netlify (frontend), Render + Neon (backend + database) |

---

## Architecture

```mermaid
flowchart LR
    Browser -->|static files| Netlify
    Browser -->|/api/*| API[ASP.NET Core API]
    API --> DB[(PostgreSQL)]
    API -->|contact emails| Resend
    API -->|captcha check| Turnstile[Cloudflare Turnstile]
    API -->|README of projects| GitHub
```

The backend is split into layers: **Controllers** only map HTTP to **Services** (business logic), services work with **EF Core** entities, and the API returns **response DTOs**, never entities directly.

```mermaid
erDiagram
    Project ||--o{ Review : has
    Review ||--o{ Reaction : has
    Review ||--o{ ReactionVote : has
    Project }o--o| ProjectImage : "image url"
    Project {
        guid Id
        string Title
        string Description
        string CaseStudy
    }
    Review {
        guid Id
        string Username
        string Comment
    }
    Reaction {
        string Emoji
        int Count
    }
    ReactionVote {
        string Emoji
        string VoterHash
    }
    ContactMessage {
        string Name
        string Email
        bool IsRead
        bool EmailSent
    }
    PageSection {
        string Key
        string Content
    }
    Document {
        string Key
        string FileName
        bytea Data
    }
```

---

## Features

- **Projects** with categories, images stored in the database and a Markdown case study (problem, solution, challenges, what I learned).
- **Reviews and reactions** 👍 ❤️ 😂 🔥, one vote per visitor (IP is hashed, not stored).
- **Contact form**: every message is saved to the database first, then sent by email. Failed emails can be resent from the admin panel.
- **Admin panel**: add / edit / delete projects, moderate reviews, read messages, edit texts on Home and About (Markdown), upload a new CV.
- **Spam protection**: rate limits per IP, honeypot field, optional Cloudflare Turnstile.
- **Themes**: 12 color themes, fully responsive layout.
- **Analytics**: optional GoatCounter (no cookies), admin visits are not counted.

---

## Project Structure

```
portfolio/
├── backend/                 ASP.NET Core API (details in backend/README_BACKEND.md)
│   ├── Controllers/
│   ├── Data/                DbContext, migrations, seed data
│   ├── Models/              Entities/, Dtos/Requests/, Dtos/Responses/
│   ├── Services/            business logic
│   └── Infrastructure/      auth, config, email, rate limiting, spam, results
├── frontend/                React + Vite
│   └── src/
│       ├── pages/           Home, About, Projects, ProjectDetails, Contacts, Admin
│       ├── components/      layout/, ui/, EditableSection, ProjectForm, CvButton
│       ├── context/         AdminContext, ThemeContext
│       ├── hooks/
│       └── content/         fallback texts
├── tests/                   backend integration tests
├── .github/workflows/       CI: tests + frontend build
├── docker-compose.yml       PostgreSQL + backend + frontend
└── netlify.toml
```

---

## Getting Started

### Everything in Docker

1. Create `backend/.env` (see [backend/README_BACKEND.md](backend/README_BACKEND.md) for all variables):

   ```env
   PGDATABASE=portfolio
   PGUSER=postgres
   PGPASSWORD=postgres
   ADMIN_LOGIN=admin
   ADMIN_PASSWORD=strong_password
   JWT_SECRET=at_least_32_characters_random_string
   ```

2. Run:

   ```bash
   docker compose up -d --build
   ```

| Service | URL |
|---|---|
| Website | http://localhost:3000 |
| API docs | http://localhost:5080/docs |
| Swagger UI | http://localhost:5080/swagger |
| PostgreSQL | localhost:5433 |

If port 3000 is busy: `FRONTEND_PORT=3001 docker compose up -d`.

### Without Docker (for development)

```bash
docker compose up -d postgres

cd backend
dotnet run

cd frontend
echo "VITE_BACKEND_URL=http://localhost:5000" > .env
npm install
npm run dev
```

### Tests

```bash
docker compose up -d postgres
TEST_PGPORT=5433 dotnet test tests
```

---

## Frontend Environment

| Variable | Description |
|---|---|
| `VITE_BACKEND_URL` | API base URL (`/api` when served behind a proxy) |
| `VITE_TURNSTILE_SITE_KEY` | Cloudflare Turnstile site key (optional) |
| `VITE_GOATCOUNTER_URL` | `https://<code>.goatcounter.com/count` (optional) |

---

MIT License.
