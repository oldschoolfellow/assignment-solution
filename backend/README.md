# Idea Voting Backend

Federated GraphQL backend for an idea voting application. Multiple NestJS subgraphs (`ideas`, `votes`, `leaderboard`) combine behind an Apollo Gateway so clients hit a single GraphQL endpoint while services remain independently deployable. PostgreSQL persists users/ideas/votes and Redis backs both the ranked leaderboard and cross-service pub/sub.

## Quick Start

> Prerequisites: Docker, Docker Compose, Node.js 18+, npm.

```bash
npm install          # install dependencies
npm run build        # compile TypeScript -> dist/
docker compose up --build
```

Once all containers are healthy:

- Gateway GraphQL Playground: `http://localhost:3000/graphql`
- Ideas subgraph: `http://localhost:3002/graphql`
- Votes subgraph: `http://localhost:3003/graphql`
- Leaderboard subgraph (includes subscriptions / Socket.IO): `http://localhost:3004/graphql`

Stop the stack with `docker compose down`.

## Project Structure

```
src/
  main.ts                         # gateway bootstrap
  app.module.ts                   # IntrospectAndCompose gateway config
  services/
    ideas/                        # ideas subgraph (GraphQL + TypeORM)
    votes/                        # votes subgraph (mutations + Redis updates)
    leaderboard/                  # leaderboard subgraph & realtime adapters
    users/                        # shared user entity
Dockerfile                        # multi-stage build used by all subgraphs
docker-compose.yml                # orchestrates db, redis, subgraphs, gateway
ARCHITECTURE.md                   # deeper system walk-through
README.md                         # (this file)
```

Each subgraph exposes its own Nest `AppModule`, TypeORM entities, and GraphQL schema; compiled output lives under `dist/services/<name>/`.

## Environment Configuration

Docker Compose loads `.env` with defaults:

```
POSTGRES_HOST=db
POSTGRES_PORT=5432
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=ideasdb
REDIS_HOST=redis
REDIS_PORT=6379
LEADERBOARD_KEY=ideas:leaderboard
LEADERBOARD_TOP_N=10
PORT=3000                       # gateway listen port
TYPEORM_RETRY_ATTEMPTS=10
TYPEORM_RETRY_DELAY=3000
```

Override any variable by adding it to `.env` or exporting in your shell before starting Compose.

## Running Locally Without Docker

1. Ensure Postgres + Redis are running locally with credentials matching `.env` (or adapt env vars).
2. Build once: `npm run build`.
3. Launch services individually:
   ```bash
   npm run start:ideas
   npm run start:votes
   npm run start:leaderboard
   npm run start:gateway
   ```
4. Seed sample data: `npm run seed`.

> Tip: use different terminals or a process manager like `npm-run-all` / `foreman`.

## Testing

Unit tests (Jest) can be run with `npm test`. The suite is minimal today; add tests per service under `test/` and adjust `jest.config.js` as needed.

## API Notes

- Gateway only supports queries/mutations. Subscriptions should connect directly to the leaderboard subgraph (Apollo Gateway JS lacks WS proxy support). Consider Apollo Router if a federated subscription endpoint is required.
- `vote` mutation (votes subgraph) triggers Redis-backed Pub/Sub to broadcast `rankedIdeasUpdated` over both GraphQL subscriptions and Socket.IO (`leaderboard-service`).
- `Idea` queries now resolve a `voters` field returning the users who voted for that idea.

## Troubleshooting

- **Gateway can’t compose / ECONNREFUSED**: ensure subgraphs are up (`docker compose logs -f ideas-service ...`). Add health checks if races persist.
- **TypeORM “Entity metadata … not found”**: check that every subgraph importing a relation registers the related entity in its `TypeOrmModule.forRoot/forFeature` config.
- **No subscription updates**: verify Redis is reachable by all services. Pub/Sub uses a custom Redis adapter; connectivity issues will silence broadcasts.

Refer to `ARCHITECTURE.md` for more technical depth on the deployment topology and future improvements.
