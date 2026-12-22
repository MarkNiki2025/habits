# Habit Tracker

Habit Tracker is a full-stack web application for building and tracking daily habits. It consists of a REST API built with Express 5 and TypeScript, a PostgreSQL database managed through Prisma 7, and a React frontend powered by Vite.

## Tech Stack

### Backend
- Node.js 22+
- Express 5
- TypeScript
- Prisma 7
- PostgreSQL 16
- JWT authentication with HttpOnly cookies
- Zod validation
- Swagger / OpenAPI 3.1

### Frontend
- React
- TypeScript
- Vite
- React Router
- Tailwind CSS

### Infrastructure
- Docker
- Docker Compose
- PostgreSQL

## Features

- User registration and authentication.
- JWT-based authentication using access and refresh tokens stored in HttpOnly cookies.
- Habit management.
- Habit scheduling.
- Daily check-ins.
- Timezone-aware calendar calculations.
- Habit statistics and streak tracking.
- API documentation through Swagger UI.

## Prerequisites

For local development:

- Node.js 22 or newer.
- npm.
- PostgreSQL 16 or newer.

For Docker-based development:

- Docker.
- Docker Compose.

## Getting Started

### Option 1: Local Development

**1. Configure the backend environment**

Create `backend/.env` using the example:

```bash
cp backend/.env.example backend/.env
```

Configure the PostgreSQL connection and authentication secrets.

Required configuration:
- `DATABASE_URL` — PostgreSQL connection string.
- Access token JWT secret — at least 32 characters.
- Refresh token JWT secret — at least 32 characters and different from the access token secret.

Never commit real environment variables or secrets.

**2. Install backend dependencies**

```bash
cd backend
npm ci
```

**3. Apply database migrations**

```bash
npx prisma migrate deploy
```

**4. Build and start the backend**

```bash
npm run build
npm start
```

The API listens on port `4000` by default.

**5. Start the frontend**

Open another terminal:

```bash
cd frontend
npm ci
npm run dev
```

The Vite development server runs at:

`http://localhost:5173`

### Option 2: Docker Compose

Docker Compose starts PostgreSQL, the backend, and the frontend together.

**1. Configure environment files**

From the repository root:

```bash
cp docker/.env.example docker/.env
cp backend/.env.example backend/.env
```

Configure the required JWT secrets in `backend/.env`.

**2. Build and start all services**

```bash
docker compose -f docker/docker-compose.yml up --build -d
```

The backend waits for PostgreSQL to become healthy, applies database migrations, and then starts the API.

**3. Check container status**

```bash
docker compose -f docker/docker-compose.yml ps
```

**4. Access the application**

| Service | URL |
|---|---|
| Frontend | http://localhost:8080 |
| Backend API | http://localhost:4000 |
| Swagger UI | http://localhost:4000/api/docs |
| OpenAPI JSON | http://localhost:4000/api/docs/openapi.json |

**5. View logs**

All services:

```bash
docker compose -f docker/docker-compose.yml logs -f
```

Backend only:

```bash
docker compose -f docker/docker-compose.yml logs -f backend
```

**6. Stop services**

Stop containers while preserving database data:

```bash
docker compose -f docker/docker-compose.yml down
```

Stop containers and remove the PostgreSQL data volume:

```bash
docker compose -f docker/docker-compose.yml down -v
```

Warning: `down -v` permanently removes the database data stored in the Docker volume.

## Database Migrations

Database schema changes are managed through Prisma migrations.

Apply all committed migrations:

```bash
cd backend
npx prisma migrate deploy
```

Migrations should be committed together with the corresponding Prisma schema changes.

Do not use destructive database reset commands against databases containing important data.

## Demo Accounts and Seed Data

The project includes four demo accounts for testing and exploring the application.

| Name | Email | Password |
|---|---|---|
| Olena | olena@example.com | 123456789 |
| Andrii | andrii@example.com | 123456789 |
| Maria | maria@example.com | 123456789 |
| Maksym | maksym@example.com | 123456789 |

All demo accounts use the password:

`123456789`

Each account has its own demo habits and check-in history.

### Running the seed

Local development:

```bash
cd backend
npm run db:seed
```

Docker:

```bash
docker compose -f docker/docker-compose.yml exec backend npm run db:seed
```

The seed is repeatable. Rerunning it replaces the demo accounts' habits and check-ins while preserving the existing users and their refresh tokens.

**Important:** Demo credentials are intended exclusively for local development and testing. Never use them for real or production data.

## API

All application endpoints use the `/api/v1` prefix.

### Authentication

Authentication is handled through JWT tokens stored in HttpOnly cookies:

- `accessToken`
- `refreshToken`

Cookies are inaccessible to client-side JavaScript.

### Timezone Management

Authenticated users can update their timezone using:

```http
PATCH /api/v1/auth/me/timezone
```

Request body:

```json
{
  "timezone": "Europe/Kyiv"
}
```

The timezone must be a valid IANA timezone identifier.

Changing the timezone affects future calendar calculations. Existing check-in dates and schedule date ranges remain unchanged.

### API Documentation

Swagger UI:

`http://localhost:4000/api/docs`

OpenAPI 3.1 specification:

`http://localhost:4000/api/docs/openapi.json`

Swagger UI loads its assets from unpkg, so an internet connection is required to render the documentation interface.

## Testing

Backend tests use the configured PostgreSQL database.

**1. Configure a disposable test database**

Set `DATABASE_URL` in `backend/.env` to point to a dedicated test database.

Never run integration tests against production data.

**2. Apply migrations**

```bash
cd backend
npx prisma migrate deploy
```

**3. Run tests**

```bash
npm test
```

**4. Build the backend**

```bash
npm run build
```

The integration suite creates temporary users and habits and cleans up after itself.

## Useful Docker Commands

Run from the repository root.

| Purpose | Command |
|---|---|
| Build and start | `docker compose -f docker/docker-compose.yml up --build -d` |
| Check containers | `docker compose -f docker/docker-compose.yml ps` |
| View all logs | `docker compose -f docker/docker-compose.yml logs -f` |
| View backend logs | `docker compose -f docker/docker-compose.yml logs -f backend` |
| Run demo seed | `docker compose -f docker/docker-compose.yml exec backend npm run db:seed` |
| Stop services | `docker compose -f docker/docker-compose.yml down` |
| Remove containers and database volume | `docker compose -f docker/docker-compose.yml down -v` |

## Project Structure

```text
habit-tracker/
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   ├── src/
│   │   ├── api/
│   │   ├── shared/
│   │   ├── tests/
│   │   └── generated/
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── features/
│   │   ├── pages/
│   │   └── shared/
│   ├── .env.example
│   └── package.json
├── docker/
│   ├── docker-compose.yml
│   └── .env.example
├── docs/
│   └── plans/
└── README.md
```

## Security Notes

- Never commit `.env` files or real credentials.
- Use different JWT secrets for access and refresh tokens.
- Keep authentication cookies HttpOnly.
- Do not expose passwords, tokens, or secrets in application logs.
- Use dedicated databases for integration testing.
- Do not use demo credentials in production.
- Enforce authentication and resource ownership on the backend.

## Development Notes

- Keep Prisma schema changes synchronized with database migrations.
- Validate environment variables centrally.
- Follow the existing feature-module architecture.
- Keep frontend API requests consistent with the existing authentication and API client configuration.
- Add tests for new backend functionality and important edge cases.
- Update this README when setup instructions, environment variables, API behavior, or development workflows change.