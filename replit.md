# Golden Mart

A full-featured e-commerce web app built as a college project. Users can browse and buy products, sellers list items, and admins manage the platform — all with JWT auth, cart, wishlist, checkout, orders, and reviews.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `SESSION_SECRET` — used as JWT signing secret

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- **Frontend**: React + Vite at `artifacts/golden-mart/` (previewPath `/`)
- **Backend**: Spring Boot 3.2 + Maven at `backend/` (proxied at `/api`)
- **DB**: MySQL (daemon, 127.0.0.1:3306, db=goldenmart) + JPA/Hibernate
- **Auth**: JWT via `SESSION_SECRET` env var; token stored in localStorage
- **API contract**: OpenAPI spec at `lib/api-spec/openapi.yaml`; generated hooks at `lib/api-client-react/src/generated/api.ts`

## Where things live

- `backend/src/main/java/com/goldenmart/` — Spring Boot source (controllers, services, repositories, models, DTOs, config)
- `backend/src/main/resources/application.properties` — DB config, JWT config
- `backend/start.sh` — starts MySQL daemon, waits for it, then runs `mvn spring-boot:run`
- `artifacts/golden-mart/src/pages/` — all frontend pages
- `artifacts/golden-mart/src/hooks/use-auth.tsx` — auth context
- `lib/api-spec/openapi.yaml` — API contract (source of truth)
- `lib/api-client-react/src/generated/api.ts` — generated React Query hooks

## Architecture decisions

- Contract-first: OpenAPI spec drives backend + generated frontend hooks via Orval
- MySQL runs as a background daemon managed by `start.sh`; no Docker required in Replit
- JWT secret sourced from `SESSION_SECRET` env var; never hardcoded
- `@Transactional(readOnly = true)` at service class level prevents lazy-loading issues when mapping entities to DTOs
- Hibernate 6.x requires enum comparisons in JPQL to use `@Param` — not inline fully-qualified enum class paths

## Product

Three roles:
- **USER** — browse products, manage cart/wishlist, checkout (UPI demo or COD), view order history, write reviews
- **SELLER** — list/edit/delete products, view seller stats dashboard
- **ADMIN** — view all orders and users, see platform-wide stats

Demo credentials (pre-seeded):
- admin@goldenmart.com / admin123
- seller@goldenmart.com / seller123
- user@goldenmart.com / user1234

## User preferences

_No explicit preferences recorded yet._

## Gotchas

- Always restart the `api-server` workflow after backend code changes (Maven recompiles on startup)
- After editing `openapi.yaml`, run `pnpm --filter @workspace/api-spec run codegen` to regenerate hooks
- `backend/start.sh` must be run instead of `mvn spring-boot:run` directly — it handles MySQL startup
- Hibernate 6 JPQL: use named `@Param` for enum comparisons, not fully-qualified class names
- Orval-generated hooks with React Query v5: always pass `queryKey: getXxxQueryKey()` alongside `enabled` in query options

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
