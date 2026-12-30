# Nur Mohammad Miah: Personal Portfolio

A database-backed portfolio with a blog, contact inbox, analytics and a private admin dashboard.

**Stack:** Next.js (App Router), TypeScript, PostgreSQL, Prisma, Tailwind CSS. Deployed on Vercel.

## Features

**Public site**
- Sticky navigation with an accessible drawer on mobile
- Hero with a typing effect and a 3D wireframe you can drag and reshape
- Resume page that prints or saves as PDF
- Services, working process, testimonials and FAQ sections, hidden when empty
- Timeline with expandable entries
- Project search and multi-tag filtering, with a detail page for each project
- Markdown blog with syntax highlighting, reading time, category tags and view counts
- Live GitHub repositories through the GitHub API
- Light and dark themes that follow the operating system until the visitor chooses

**Admin dashboard (`/admin`)**
- Create, edit and delete projects (with image upload), posts (with live Markdown preview), skills, timeline entries and home page sections
- Inbox: read, mark as read, delete
- Analytics: total views, 14-day chart, top pages, most viewed project, unread messages
- Profile settings and password change

## Run it locally

Needs Node.js 22+ and a PostgreSQL database.

```bash
git clone https://github.com/nurmohammad234/nur-portfolio.git
cd nur-portfolio
npm install
cp .env.example .env      # then fill in the values
npx prisma generate
npx prisma migrate deploy # creates the tables
npm run db:seed           # creates the admin and starter content
npm run dev
```

Open http://localhost:3000 and sign in at http://localhost:3000/admin.

## Environment variables

| Name | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `DATABASE_URL_UNPOOLED` | No | Direct connection used for migrations |
| `ADMIN_EMAIL` | First run | Email of the first admin |
| `ADMIN_PASSWORD` | First run | Password of the first admin, 10+ characters |
| `GITHUB_TOKEN` | No | Raises the GitHub API rate limit |

`ADMIN_*` values are read only while the database has no admin. Change the password later in **Settings**.

## Deploy to Vercel

1. Import this repository in Vercel.
2. Add a PostgreSQL database (for example Neon, from the Storage tab). It sets `DATABASE_URL`.
3. Add `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
4. Deploy. The build applies migrations and seeds an empty database.

## How it works

```
prisma/            schema, migrations, seed
src/app/(site)/    public pages
src/app/admin/     dashboard pages and server actions
src/app/api/       image upload, image serving, view counter
src/components/    UI components
src/lib/           database, auth, GitHub, helpers
```

- **Auth:** bcrypt password hashes. Sessions use a random token in an HTTP-only cookie, and only its SHA-256 hash is stored. Sign-in is rate limited. Every admin page and action checks the session.
- **Images:** resized in the browser, verified on the server and stored in PostgreSQL, because Vercel's disk is not persistent.
- **Contact form:** validated on the server, with a honeypot and a per-visitor hourly limit.
