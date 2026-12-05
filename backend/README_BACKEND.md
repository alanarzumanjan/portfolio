# Portfolio API Backend

This is the backend for a portfolio project built with **ASP.NET Core** and **Entity Framework Core** using **PostgreSQL** as the database. It supports project management, user reviews, emoji-based reactions, email contact form, and protected Swagger access.

## Features

- **Projects CRUD**: Add, update, delete, and list portfolio projects.
- **Reviews**: Users can leave comments on projects.
- **Reactions**: Add emoji reactions to reviews.
- **Contact Form**: Sends messages to your email via a contact endpoint.
- **API docs**: public read-only ReDoc at `/docs`, interactive Swagger UI (Basic Auth) in Development.
- **Health Check**: Endpoint for service monitoring.
- **CORS Policy**: Configurable frontend access policy for development and production.

---

## Technologies

- ASP.NET Core
- Entity Framework Core (EF Core)
- PostgreSQL (Npgsql)
- Swagger + ReDoc (Swashbuckle)
- Built-in ASP.NET Core rate limiting
- MailKit (Email service)
- DotNetEnv (.env loading)

---

## Project Structure

```
backend/
├── Controllers/            thin API controllers, only map HTTP to services
├── Data/
│   ├── AppDbContext.cs
│   ├── Migrations/
│   └── Seed/               default content for editable page sections
├── Models/
│   ├── Entities/           EF Core entities, one file per entity
│   └── Dtos/
│       ├── Requests/       request bodies
│       └── Responses/      what the API returns (entities are never returned directly)
├── Services/               business logic: projects, reviews, reactions, contacts, sections, documents, images
├── Infrastructure/
│   ├── Auth/               JWT, Swagger Basic Auth
│   ├── Config/             .env loading, PostgreSQL connection string
│   ├── Email/              Resend / SMTP / no-op senders
│   ├── RateLimiting/       rate limit policies, voter key
│   ├── Results/            ServiceResult → HTTP response mapping
│   └── Spam/               honeypot + Cloudflare Turnstile
├── wwwroot/cv/             CV that is imported into the database on first start
└── Program.cs
```

---

## Setup & Run

1. **Clone the repository**:

   ```bash
   git clone https://github.com/alanarzumanjan/portfolio.git
   cd portfolio/backend
   ```

2. **Create `.env` file** in `/backend` directory:

   ```env
   PGHOST=localhost
   PGPORT=5433
   PGDATABASE=portfolio
   PGUSER=postgres
   PGPASSWORD=postgres
   EMAIL_ADDRESS=your_email@gmail.com
   EMAIL_PASSWORD=your_app_password
   EMAIL_NAME=Your Name
   SWAGGER_ADMIN_LOGIN=admin
   SWAGGER_ADMIN_PASSWORD=secret
   ADMIN_LOGIN=admin
   ADMIN_PASSWORD=strong_password
   JWT_SECRET=at_least_32_characters_random_string
   ALLOWED_FRONTEND_ORIGIN=https://your-site.netlify.app,https://your-domain.com
   TRUST_PROXY_HEADERS=false
   VOTER_SALT=any_random_string
   TURNSTILE_SECRET_KEY=
   ```

3. **Start PostgreSQL**:

   ```bash
   docker compose up -d
   ```

4. **Run the app**:

   ```bash
   ASPNETCORE_ENVIRONMENT=Development dotnet run
   ```

   > Migrations are applied automatically on startup.

5. **Open API docs**:
   - Read-only docs: [http://localhost:5000/docs](http://localhost:5000/docs)
   - Swagger UI (Development only): [http://localhost:5000/swagger](http://localhost:5000/swagger), authenticate with Swagger credentials from `.env`

---

## Contact Endpoint

**POST /Contacts**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "message": "Hello, this is a test."
}
```

Sends an email to your configured Gmail inbox.

---

## Contact Messages & Email

- Every message from the contact form is saved to PostgreSQL first (`ContactMessages` table), then an email is sent.
- If email fails, the message is not lost: it is visible in the admin panel (`/admin/messages`) with the error, and can be resent.
- Email provider is chosen on startup:
  1. **Resend** if `RESEND_API_KEY` is set (recommended, does not depend on Google account password).
  2. **Gmail SMTP** if `EMAIL_ADDRESS` + `EMAIL_PASSWORD` (App Password) are set.
  3. Otherwise messages are only saved to the database.
- Env vars:
  ```env
  RESEND_API_KEY=re_xxxxxxxx
  RESEND_FROM=Portfolio <onboarding@resend.dev>
  CONTACT_TO_EMAIL=you@example.com
  ```
  `CONTACT_TO_EMAIL` defaults to `EMAIL_ADDRESS`. With `onboarding@resend.dev`, Resend delivers only to the email of your Resend account.
- Admin API: `GET /contacts`, `PATCH /contacts/{id}/read`, `POST /contacts/{id}/resend`, `DELETE /contacts/{id}`.

---

## Admin Panel

- Login page on frontend: `/admin`. After login, the Projects page shows **Add project** and **Edit**, reviews get **Delete**, header gets **Messages**.
- `POST /auth/login` sets an `httpOnly` cookie `admin_token` (JWT, 8 hours) and also returns the token in the body for Swagger.
- `POST /auth/logout` removes the cookie. `GET /auth/me` checks the session.
- Requests that change data with the cookie must send `X-Requested-With: XMLHttpRequest` (CSRF protection). Requests with `Authorization: Bearer <token>` don't need it.
- Admin only: `POST/PATCH/DELETE /projects`, `POST /projects/image`, `PATCH/DELETE /reviews/{id}`, `DELETE /reactions/{id}`, `GET/PATCH/DELETE /contacts`.
- `ADMIN_LOGIN` / `ADMIN_PASSWORD` fall back to Swagger credentials if not set.
- Without `JWT_SECRET` a random key is used and admin has to log in again after every restart.
- In production the cookie is `Secure; SameSite=None`. If frontend and backend are on different domains, browsers that block third-party cookies (Safari) will not keep the session. Best option: serve API from the same site (`api.your-domain.com` + `your-domain.com`) or proxy `/api/*` through Netlify.

---

## Images

- Project images are stored in PostgreSQL (`ProjectImages` table, `bytea`), not on disk.
- `POST /projects/image` (admin): `.png`, `.jpg`, `.jpeg`, `.webp`, max 5 MB, content is checked by file signature.
- `GET /images/{id}` returns the image with `Cache-Control: public, max-age=31536000, immutable`.
- Old image is deleted when a project gets a new image or is deleted (if no other project uses it).
- Uploaded but never used images are deleted on startup (older than 1 hour).
- On startup, projects with old file paths (`/images/name.png`) are imported from `wwwroot/images` into the database automatically. After that the folder can be deleted.

---

## Page Sections

- Editable text blocks are stored as Markdown in the `PageSections` table: About page (`skills`, `about`, `concepts`) and Home page (`home-tagline`, `home-intro`).
- Default content is seeded by the `AddPageSections` and `AddHomeSections` migrations.
- `GET /sections` and `GET /sections/{key}` are public, `PUT /sections/{key}` with `{ "content": "..." }` is admin only (max 20000 chars).
- Supported Markdown on the site: `### heading`, `- list`, `**bold**`, `[link](url)`, `` `code` ``. Raw HTML is not rendered.

---

## CV

- CV is stored in PostgreSQL (`Documents` table, key `cv`).
- `GET /cv` downloads the file, `GET /cv/info` returns name, size and update date.
- `POST /cv` (admin, multipart `file`): `.pdf` only, max 5 MB, content is checked by `%PDF-` signature.
- On startup, if there is no CV in the database, the first PDF from `wwwroot/cv/` is imported. After that the folder can be deleted.

---

## Project Case Studies

- Projects have an optional `caseStudy` field (Markdown, max 20000 chars): problem, solution, challenges, what I learned.
- It is edited in the project form in admin mode and shown on the project page.

---

## Spam Protection

- **Honeypot**: contact form and review form have a hidden `website` field. If it is filled, the request returns `200` but nothing is saved.
- **Cloudflare Turnstile** (optional): set `TURNSTILE_SECRET_KEY` on the backend and `VITE_TURNSTILE_SITE_KEY` on the frontend. Then `POST /contacts` and `POST /reviews/{id}` need a valid `captchaToken`, otherwise `400`. Without the secret the check is off.

---

## Rate Limiting

Built-in `Microsoft.AspNetCore.RateLimiting`, fixed window per client IP:

| Endpoint | Limit |
|---|---|
| `POST /contacts` | 3 per 10 minutes |
| `POST /auth/login` | 5 per 10 minutes |
| `POST /reviews/{id}` | 5 per 10 minutes |

Over the limit the API returns `429`.

---

## Reviews & Reactions

- Anyone can add a review (max 50 chars name, 2000 chars comment, 5 reviews per 10 minutes per IP).
- Reactions: 👍 ❤️ 😂 🔥. One vote per emoji per review per visitor. Visitor = SHA-256 of IP + `VOTER_SALT`, raw IP is not stored.
- `GET /reviews/project/{id}` returns `reactedByMe` for every reaction.

---

## Reverse Proxy

If the API runs behind Nginx, Cloudflare, Render, Fly.io etc., set `TRUST_PROXY_HEADERS=true`. Then the real client IP is taken from `X-Forwarded-For` for rate limiting and reactions. Don't enable it when the API is open directly to the internet, otherwise anyone can fake their IP.

---

## Tests

Integration tests are in `../tests` (xUnit + `WebApplicationFactory`). Each test class creates its own temporary database and drops it after.

```bash
docker compose up -d
TEST_PGPORT=5433 dotnet test ../tests
```

`TEST_PGHOST`, `TEST_PGPORT`, `TEST_PGUSER`, `TEST_PGPASSWORD` default to `localhost`, `5432`, `postgres`, `postgres`. GitHub Actions runs the same tests on every push (`.github/workflows/ci.yml`).

---

## API Docs

- `GET /docs` — public read-only ReDoc page, works in Production too.
- `GET /swagger/v1/swagger.json` — OpenAPI spec (public).
- `/swagger` — Swagger UI with "Try it out", only in Development and behind Basic Auth (`SWAGGER_ADMIN_LOGIN` / `SWAGGER_ADMIN_PASSWORD`).

---

## Health Check

**GET /health**  
Returns `200 OK` if the database is reachable.

---

## Notes

- Real environment variables have priority over `.env` (useful for Docker and hosting).
- `ASPNETCORE_ENVIRONMENT` can be set in `.env`. In `Production` the app fails on start if `PG*` variables are missing.
- Swagger UI and "allow any origin" CORS work only in `Development`. In `Production` CORS allows only `ALLOWED_FRONTEND_ORIGIN`.

---

## To Do

- Add logging to file

---

MIT License.
