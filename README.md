### Personal Portfolio — Developer Website

My personal portfolio: projects with case studies, reviews with emoji reactions, a contact form and an admin panel to edit everything without touching the code.

**API docs:** `/docs`

---

#### Stack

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

#### System Architecture

The browser loads the React app from Netlify and talks to the API on Render directly. All secrets (database, email, Turnstile, JWT key) live only on the server side.

<p align="center">
  <img src="docs/images/architecture.png" alt="System architecture" width="900" />
  <br />
  <em>System architecture: data flow and the protected zone. Source: <a href="docs/images/architecture.excalidraw">architecture.excalidraw</a> (open on excalidraw.com to edit)</em>
</p>

The backend is split into layers: **Controllers** only map HTTP to **Services** (business logic), services work with **EF Core** entities, and the API returns **response DTOs**, never entities directly.

#### Entity Relationship Diagram (ERD)

Reviews, reactions and gallery images are linked to projects with foreign keys and are deleted together with them. Images and the CV are stored in the database as `bytea`, because the disk on Render is not persistent.

<p align="center">
  <img src="docs/images/erd.png" alt="Entity Relationship Diagram" width="900" />
  <br />
  <em>Database schema (PostgreSQL)</em>
</p>

---

#### Features

- **Projects** with categories, a thumbnail, a gallery and an architecture diagram — all images are stored in the database and uploaded from the admin mode. Main projects have a full case study page.
- **Reviews and reactions** 👍 ❤️ 😂 🔥, one vote per visitor (IP is hashed, not stored).
- **Contact form**: every message is saved to the database first, then sent by email. Failed emails can be resent from the admin panel.
- **Admin panel**: add / edit / delete projects, upload thumbnails and gallery images, moderate reviews, read messages, set project order, upload a new CV.
- **Spam protection**: rate limits per IP, honeypot field, optional Cloudflare Turnstile.
- **Themes**: 12 color themes, fully responsive layout.
- **Analytics**: optional GoatCounter (no cookies), admin visits are not counted.
