---
name: Golden Mart Stack
description: Full stack details for the Golden Mart e-commerce college project
---

## Stack
- **Frontend**: React + Vite at `artifacts/golden-mart/`, previewPath `/`
- **Backend**: Spring Boot 3.2 at `backend/`, exposed at `/api` via proxy
- **Database**: MySQL running as daemon at 127.0.0.1:3306, DB `goldenmart`, root pw via secret
- **Auth**: JWT via `SESSION_SECRET` env var → `application.properties` jwt.secret

## Start Command
`backend/start.sh` — starts MySQL daemon, waits for ready, then runs `mvn spring-boot:run`

## Demo Credentials (seeded)
- admin@goldenmart.com / admin123 (ADMIN)
- seller@goldenmart.com / seller123 (SELLER)
- user@goldenmart.com / user1234 (USER)

## Key Paths
- OpenAPI spec: `lib/api-spec/openapi.yaml`
- Generated hooks: `lib/api-client-react/src/generated/api.ts`
- Run codegen: `pnpm --filter @workspace/api-spec run codegen`

**Why:** Monorepo with pnpm workspaces; backend is Java/Maven, frontend is TypeScript/Vite; JWT token stored in localStorage and injected via setAuthTokenGetter.
