# Habit Tracker

Habit Tracker is a web app with an Express API, PostgreSQL database, and web frontend.

## Local setup

Use Node.js 22 or newer and PostgreSQL 16. Configure `backend/.env` from `backend/.env.example` with a local PostgreSQL URL and two different JWT secrets, each at least 32 characters. Then:

```bash
cd backend
npm ci
npx prisma migrate deploy
npm run build
npm start
```

The API listens on port `4000` by default. Run the frontend from `frontend/` with `npm ci` and `npm run dev` (Vite uses port `5173`).

## API

All application routes use `/api/v1`. Authentication uses HttpOnly `accessToken` and `refreshToken` cookies. Swagger UI is available at `http://localhost:4000/api/docs`; the OpenAPI 3.1 document is at `http://localhost:4000/api/docs/openapi.json`. Swagger UI assets load from unpkg, so the browser needs internet access to render the interface.

The authenticated `PATCH /api/v1/auth/me/timezone` endpoint accepts `{ "timezone": "Europe/Kyiv" }`. Updating timezone affects future calendar calculations; stored check-in dates and schedule date ranges remain unchanged.

## Database migrations and demo seed

Apply committed migrations with:

```bash
cd backend
npx prisma migrate deploy
```

Run the repeatable demo seed explicitly with:

```bash
npm run db:seed
```

It manages four demo accounts (`olena@example.com`, `andrii@example.com`, `maria@example.com`, `maksym@example.com`), all with password `123456789`. Reruns replace those accounts' habits and check-ins while preserving their users and refresh tokens. Do not use these demo credentials for real data.

## Docker Compose

From the repository root, copy the example files and fill in JWT secrets in `backend/.env`:

```bash
cp docker/.env.example docker/.env
cp backend/.env.example backend/.env
docker compose -f docker/docker-compose.yml up --build -d
```

The backend waits for PostgreSQL health, runs `prisma migrate deploy`, then starts the API. To seed demo data in the container:

```bash
docker compose -f docker/docker-compose.yml exec backend npm run db:seed
```

Check service state with `docker compose -f docker/docker-compose.yml ps`. The API is at `http://localhost:4000`; the frontend is at `http://localhost:8080`. Stop services with `docker compose -f docker/docker-compose.yml down`. Adding `-v` also removes the PostgreSQL data volume.

## Tests

Configure `backend/.env` to point `DATABASE_URL` at a disposable test database, apply migrations there, then run:

```bash
cd backend
npm test
npm run build
```

The integration suite uses the configured database and creates temporary users and habits. It cleans up after itself; do not point it at production data.

# Підняти БД, backend і frontend та перезібрати образи
docker compose -f docker/docker-compose.yml up --build -d

# Перевірити стан контейнерів
docker compose -f docker/docker-compose.yml ps

# Дивитися логи всіх сервісів
docker compose -f docker/docker-compose.yml logs -f

# Логи конкретного сервісу
docker compose -f docker/docker-compose.yml logs -f backend

# Запустити demo seed
docker compose -f docker/docker-compose.yml exec backend npm run db:seed

# Зупинити сервіси, залишивши дані БД
docker compose -f docker/docker-compose.yml down

# Зупинити сервіси й видалити дані PostgreSQL
docker compose -f docker/docker-compose.yml down -v

                const DEMO_PASSWORD = "123456789";
    "olena@example.com", name: "Olena", timezone: "Europe/Kyiv" },
  { email: "andrii@example.com", name: "Andrii", timezone: "Europe/Kyiv" },
  { email: "maria@example.com", name: "Maria", timezone: "Europe/Kyiv" },
  { email: "maksym@example.com", name: "Maksym", timezone: "Europe/Kyiv" },