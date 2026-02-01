# Healthboard

Personal health dashboard for tracking biomarkers from lab results over time.

## Features

- Upload lab result PDFs and extract biomarker data with Gemini AI
- Track biomarkers across categories: hematology, lipids, metabolic, liver, kidney, thyroid
- Visualize trends with charts
- Search and filter biomarkers
- File storage on Cloudflare R2

## Tech Stack

- Frontend: Angular 21, Angular Material, Chart.js
- Backend: NestJS 11, Prisma 7, PostgreSQL
- AI: Google Gemini for PDF parsing
- Storage: Cloudflare R2 (S3-compatible)
- Monorepo: Nx 22

## Prerequisites

- Node.js 20+
- PostgreSQL
- Cloudflare R2 bucket (for file uploads)
- Google Gemini API key

## Setup

1. Clone the repo and install dependencies:

```sh
npm install
```

2. Copy the environment file and fill in your values:

```sh
cp .env.example .env
```

Required variables:

- DATABASE_URL: PostgreSQL connection string
- JWT_SECRET: secret for signing auth tokens
- GEMINI_API_KEY: Google Gemini API key
- R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME: Cloudflare R2 credentials

3. Set up the database:

```sh
npx prisma migrate deploy
npx prisma db seed
```

4. Start the API:

```sh
npx nx serve api
```

5. Start the UI:

```sh
npx nx serve ui
```

## Project Structure

```
apps/
  api/          NestJS backend
  api-e2e/      API end-to-end tests
  ui/           Angular frontend
  ui-e2e/       UI end-to-end tests (Playwright)
prisma/
  schema.prisma Database schema
  seed.ts       Seed script
```

## Commands

```sh
npx nx serve ui          # run frontend dev server
npx nx serve api         # run backend dev server
npx nx build ui          # production build (frontend)
npx nx build api         # production build (backend)
npx nx test ui           # run frontend tests
npx nx test api          # run backend tests
npx nx lint ui           # lint frontend
npx nx lint api          # lint backend
npx nx graph             # view project dependency graph
```

## Demo Credentials

After seeding the database:

- Email: demo@healthboard.com
- Password: password123

## License

MIT
