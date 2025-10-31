# Voting and Ranking System

Full-stack idea voting application composed of a NestJS federated GraphQL backend and a React frontend. Participants can browse ranked ideas, drill into details, and cast a single vote thanks to Redis-backed realtime updates.

**Access ARCHITECTURE file on notion**: https://www.notion.so/Voting-Ranking-System-29a7371c77f980a9a7b5d390ce22eec5

## Features

- **Composable GraphQL client** — Apollo-based HTTP queries and `graphql-ws` subscriptions split into `services/graphql/{client,queries,subscriptions}` for clean separation.
- **Realtime leaderboard events** — Redis pub/sub triggers `rankedIdeasUpdated` broadcasts over GraphQL subscriptions and Socket.IO whenever votes change.
- **Single-vote enforcement** — `VotesContext` tracks `hasUserVoted`, issues vote mutations, and surfaces `ALREADY_VOTED` feedback; the backend guarantees one vote per user.
- **Context-first frontend architecture** — `IdeasContext`, `VotesContext`, and `UserContext` coordinate idea paging, vote caching, and identity while helpers in `src/utils` (notifications) keep components light.

## Repository Layout

```
backend/                    # NestJS gateway + subgraphs (ideas, votes, leaderboard)
frontend/                   # React SPA (TypeScript, React Router, Apollo Client)
docker-compose.yml          # Spins up Postgres, Redis, backend services, frontend
Makefile                    # Convenience targets for Docker Compose workflows
```

Each package also ships its own README (see `backend/README.md` for gateway/subgraph specifics).

## Prerequisites

- Node.js 18+
- npm
- Docker & Docker Compose (optional but recommended for parity with production)

## Quick Start (Docker + Make)

The root `Makefile` wraps the most common Docker Compose commands:

```bash
make build         # docker compose build
make up            # docker compose up (foreground)
make up-detached   # docker compose up -d
make logs          # docker compose logs -f
make down          # docker compose down
make clean         # docker compose down -v --remove-orphans
```

A full stack boot is therefore:

```bash
make build
make up
```

Services are exposed on:

- Frontend: http://localhost:3001
- Gateway GraphQL Playground: http://localhost:3000/graphql
- Ideas subgraph (direct): http://localhost:3002/graphql
- Votes subgraph (direct): http://localhost:3003/graphql
- Leaderboard subgraph (direct & subscriptions): http://localhost:3004/graphql

Shut everything down with `make down` (or `make clean` to remove volumes/orphans).

## Running Without Docker

### Backend

```bash
cd backend
npm install
npm run build 
npm run start:ideas
npm run start:votes
npm run start:leaderboard
npm run start:gateway
```

Ensure Postgres and Redis match the values in `backend/.env` (override via env vars as needed).

### Frontend

```bash
cd frontend
npm install
npm start
```

The React dev server defaults to http://localhost:3001.

## Testing

- Backend: `cd backend && npm test`
- Frontend: `cd frontend && npm test`

Add to the suites as new behaviour is introduced.

## Troubleshooting

- **GraphQL schema mismatch**: rebuild/restart the backend after schema changes so the gateway exports the latest SDL.
- **Subscriptions silent**: confirm Redis connectivity (`LEADERBOARD_KEY`, `LEADERBOARD_TOP_N`) and check leaderboard logs.

Enjoy building!
