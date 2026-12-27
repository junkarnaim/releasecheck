
# ReleaseCheck — Release Checklist Management System

A full-stack release management application that helps development teams plan, track, and monitor software releases through a structured 10-step checklist.

## Features

- Create and manage software releases.
- Track release completion through 10 predefined checklist steps.
- Automatically calculate release status:
  - PLANNED — No checklist steps completed.
  - ONGOING — Some checklist steps completed.
  - DONE — All checklist steps completed.
- Calculate release progress as a percentage.
- Update additional release information.
- Delete releases.
- Persist release data in PostgreSQL.
- GraphQL API for frontend-backend communication.
- Responsive React user interface.

## Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite |
| API | GraphQL, Apollo Server |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| ORM | Prisma |
| Testing | Jest |
| Deployment | To be configured |
| Containerization | Docker, Docker Compose |

## Architecture

```text
React Frontend
      |
      | Apollo Client
      v
GraphQL API
      |
      | Apollo Server + Express
      v
GraphQL Resolvers
      |
      | Prisma ORM
      v
PostgreSQL Database
```

## Release Status Logic

The application uses the number of completed checklist steps to determine release status.

| Completed steps | Status | Progress |
|---|---|---|
| 0 of 10 | PLANNED | 0% |
| 1–9 of 10 | ONGOING | 10–90% |
| 10 of 10 | DONE | 100% |

Progress formula:

`Progress = (Completed steps / Total steps) × 100`

## Checklist Steps

1. Code review completed
2. Unit tests passed
3. Integration tests passed
4. QA approval received
5. Security checks completed
6. Database migrations verified
7. Staging deployment completed
8. Production environment verified
9. Production deployment completed
10. Post-deployment monitoring completed

## Database Schema

The application uses a PostgreSQL `Release` model.

| Field | Type | Description |
|---|---|---|
| id | String (UUID) | Primary key |
| name | String | Release name |
| date | DateTime | Scheduled release date |
| additionalInfo | String? | Optional notes |
| completedSteps | String[] | Completed checklist step IDs |
| createdAt | DateTime | Creation timestamp |
| updatedAt | DateTime | Last update timestamp |

## GraphQL API

Endpoint:

`POST /graphql`

### Queries

Fetch all releases:

```graphql
query {
  releases {
    id
    name
    date
    status
    progress
  }
}
```

Fetch one release:

```graphql
query {
  release(id: "RELEASE_ID") {
    id
    name
    status
    completedSteps
    progress
  }
}
```

### Mutations

Create a release:

```graphql
mutation {
  createRelease(
    name: "ReleaseCheck v1.0"
    date: "2027-01-15T10:00:00.000Z"
    additionalInfo: "First production release"
  ) {
    id
    name
    status
  }
}
```

Update checklist progress:

```graphql
mutation {
  updateRelease(
    id: "RELEASE_ID"
    completedSteps: ["code-review", "unit-tests"]
  ) {
    id
    status
    progress
  }
}
```

Delete a release:

```graphql
mutation {
  deleteRelease(id: "RELEASE_ID")
}
```

## Local Setup

### Prerequisites

- Node.js 22 or later
- npm
- PostgreSQL database

### 1. Clone the repository

```bash
git clone https://github.com/junkarnaim/releasecheck.git
cd releasecheck
```

### 2. Install backend dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
PORT=4000
DATABASE_URL="YOUR_POSTGRESQL_CONNECTION_STRING"
```

Replace the database URL with your own PostgreSQL connection string.

### 4. Generate Prisma Client and run migrations

```bash
npx prisma generate
npx prisma migrate deploy
```

### 5. Start the backend

```bash
npm run dev
```

Backend:

`http://localhost:4000`

Health check:

`http://localhost:4000/health`

GraphQL:

`http://localhost:4000/graphql`

### 6. Start the frontend

Open another terminal:

```bash
cd client
npm install
npm run dev
```

Frontend:

`http://localhost:5173`

For a deployed backend, configure:

```env
VITE_GRAPHQL_URL=https://YOUR-BACKEND-URL/graphql
```

## Automated Tests

Run backend tests:

```bash
npm test
```

The current test suite covers:

- PLANNED status calculation.
- ONGOING status calculation.
- DONE status calculation.
- Exactly 10 checklist steps.
- Progress percentage calculation.

## Docker

The repository includes:

- `Dockerfile`
- `docker-compose.yml`
- `.dockerignore`

To start the containerized application on a machine with Docker installed:

```bash
docker compose up --build
```

## Performance Testing

Performance testing and optimization measurements will be documented here after running the baseline and optimized stress tests.

| Metric | Baseline | Optimized |
|---|---:|---:|
| Requests per second | Pending | Pending |
| Average latency | Pending | Pending |
| Error rate | Pending | Pending |

No benchmark values are claimed until measured.

## Design Decisions

- GraphQL provides a single API interface for frontend operations.
- Prisma provides type-safe database access.
- PostgreSQL stores persistent release data.
- Checklist definitions are maintained in backend code to keep them consistent across releases.
- Completed checklist state is stored separately for each release.
- Release status and progress are derived from completed steps rather than manually stored, preventing inconsistent status values.

## Author

**Junkar Naim**

GitHub: https://github.com/junkarnaim

Repository: https://github.com/junkarnaim/releasecheck

