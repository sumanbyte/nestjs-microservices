# NestJS Microservices

A learning-oriented e-commerce backend built as a **NestJS monorepo**. External clients talk to a single **HTTP gateway**; domain logic lives in independent **microservices** that communicate over **RabbitMQ**. Shared contracts and RPC utilities live in a common library so services stay loosely coupled but type-safe.

---

## Bird's-Eye Architecture

```
                    ┌─────────────────────────────────────────┐
                    │           External Clients              │
                    │     (browser, mobile, API consumers)      │
                    └────────────────────┬────────────────────┘
                                         │ HTTP
                                         ▼
┌────────────────────────────────────────────────────────────────────────┐
│                         GATEWAY  (apps/gateway)                        │
│  Express HTTP  ·  Clerk JWT auth  ·  MongoDB (users)  ·  RPC clients   │
└────────────┬───────────────────────┬───────────────────────┬───────────┘
             │ RMQ                   │ RMQ                   │ RMQ
             ▼                       ▼                       ▼
   ┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
   │     CATALOG     │     │      MEDIA      │     │     SEARCH      │
   │  apps/catalog   │     │   apps/media    │     │   apps/search   │
   │  MongoDB        │     │  (stub)         │     │  (stub)         │
   └─────────────────┘     └─────────────────┘     └─────────────────┘
             ▲                       ▲                       ▲
             └───────────────────────┴───────────────────────┘
                              RabbitMQ Broker
                         (durable per-service queues)
```

### Request flow (example: create product)

```mermaid
sequenceDiagram
    participant Client
    participant Gateway
    participant Clerk
    participant MongoUsers as MongoDB (users)
    participant RMQ as RabbitMQ
    participant Catalog
    participant MongoCatalog as MongoDB (catalog)

    Client->>Gateway: POST /products + Bearer token
    Gateway->>Clerk: Verify JWT
    Clerk-->>Gateway: clerkUserId, email, name
    Gateway->>MongoUsers: Upsert user profile
    Gateway->>RMQ: send("catalog.create-product", payload)
    RMQ->>Catalog: Deliver message
    Catalog->>MongoCatalog: Persist product
    Catalog-->>RMQ: Product document
    RMQ-->>Gateway: RPC response
    Gateway-->>Client: 201 + product JSON
```

The gateway is the **only public HTTP surface**. Microservices are headless: they listen on RabbitMQ queues and expose `@MessagePattern` handlers—no direct HTTP ports for domain services.

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Runtime | Node.js |
| Language | TypeScript 5 |
| Framework | NestJS 11 (`@nestjs/core`, `@nestjs/microservices`, `@nestjs/platform-express`) |
| Package manager | pnpm |
| Inter-service transport | RabbitMQ via `amqplib` + `amqp-connection-manager` |
| Databases | MongoDB with Mongoose (`@nestjs/mongoose`) |
| Authentication | [Clerk](https://clerk.com) (`@clerk/backend`) — JWT verification |
| Validation | `class-validator`, `class-transformer` |
| Reactive utilities | RxJS (`firstValueFrom` for RPC calls) |
| Testing | Jest, Supertest |
| Linting / formatting | ESLint 9, Prettier |

---

## Repository Layout

This is a **NestJS monorepo** (`nest-cli.json` → `"monorepo": true`). Applications live under `apps/`; cross-cutting code lives under `libs/`.

```
nestjs-microservices/
├── apps/
│   ├── gateway/          # HTTP API gateway (entry point)
│   ├── catalog/          # Product catalog microservice
│   ├── media/            # Media microservice (health/ping scaffold)
│   └── search/           # Search microservice (health/ping scaffold)
├── libs/
│   └── rpc/              # Shared DTOs, schemas, RPC helpers, error mapping
├── .env.example          # Environment variable template
├── nest-cli.json         # Monorepo project definitions
└── tsconfig.json         # Path alias: app/rpc → libs/rpc/src
```

### Applications

| App | Role | Transport | Persistence |
|-----|------|-----------|-------------|
| **gateway** | Public REST API, authentication, orchestration | HTTP (Express) | `MONGO_URI_USERS` — user profiles synced from Clerk |
| **catalog** | Product CRUD | RabbitMQ (`catalog_queue`) | `MONGO_URI_CATALOG` — product documents |
| **media** | Future: file/image handling | RabbitMQ (`media_queue`) | — |
| **search** | Future: product search/indexing | RabbitMQ (`search_queue`) | — |

Each microservice sets `process.title` on boot (e.g. `gateway`, `Catalog`) for easier process identification in logs and tooling.

---

## Communication Model

### RabbitMQ queues

Every microservice binds to its own **durable queue**. The gateway registers three `ClientProxy` instances via `ClientsModule.register()`—one per downstream service.

| Client name | Queue env var | Default queue |
|-------------|---------------|---------------|
| `CATALOG_CLIENT` | `CATALOG_QUEUE` | `catalog_queue` |
| `MEDIA_CLIENT` | `MEDIA_QUEUE` | `media_queue` |
| `SEARCH_CLIENT` | `SEARCH_QUEUE` | `search_queue` |

Broker URL: `RABBITMQ_HOST` (default `amqp://localhost:5672`).

### Message patterns

Handlers use NestJS `@MessagePattern()` decorators. Pattern names are namespaced by domain:

| Pattern | Service | Purpose |
|---------|---------|---------|
| `service.ping` | catalog, media, search | Health / connectivity check |
| `catalog.get-all-products` | catalog | List products |
| `catalog.get-product-by-id` | catalog | Fetch one product |
| `catalog.create-product` | catalog | Create product |
| `catalog.update-product` | catalog | Update product |
| `catalog.delete-product` | catalog | Delete product |

The gateway calls downstream services with `client.send(pattern, payload)` and awaits the result via `firstValueFrom()` from RxJS.

---

## Shared RPC Library (`libs/rpc`)

Imported as `app/rpc` (TypeScript path alias). Keeps contracts and error semantics consistent across services.

| Module | Responsibility |
|--------|----------------|
| `products/product.dto.ts` | `CreateProductDto`, `UpdateProductDto` — validated with class-validator |
| `products/products.schema.ts` | Mongoose `Product` schema and `ProductStatus` enum |
| `rpc.helpers.ts` | Throw structured `RpcException`s (`rpcBadRequest`, `rpcNotFound`, etc.) |
| `rpc-types.ts` | `RpcErrorCode`, `RpcErrorPayload` union |
| `rpc-exception.filter.ts` | Global filter on microservices — maps validation/HTTP errors to RPC payloads |
| `rpc.setup.ts` | `applyToMicroserviceLayer()` — wires ValidationPipe + RpcExceptionFilter |
| `http/rpc-error-mapper.ts` | `mapRpcErrorToHttp()` — translates RPC errors back to HTTP exceptions on the gateway |

### Error contract

Microservices throw `RpcException` with a structured payload:

```ts
{ code: "BAD_REQUEST" | "NOT_FOUND" | "UNAUTHORIZED" | ..., message: string, details?: object }
```

The gateway's `mapRpcErrorToHttp()` converts these into standard NestJS HTTP exceptions (`BadRequestException`, `NotFoundException`, etc.) so clients always receive familiar HTTP status codes.

---

## Authentication & Authorization

Authentication is handled entirely in the **gateway**—microservices trust the gateway to attach identity (e.g. `createdByClerkUserId`) to RPC payloads.

1. **Clerk JWT** — `AuthService` verifies Bearer tokens with `@clerk/backend`.
2. **Global guard** — `JwtAuthGuard` is registered as `APP_GUARD` in `AuthModule`.
3. **Public routes** — decorate handlers with `@Public()` to skip auth (e.g. `GET /health`).
4. **Current user** — `@CurrentUser()` injects a `UserContext` (`clerkUserId`, `email`, `name`, `role`).
5. **Role checks** — `@Admin()` (via `REQUIRED_ROLE_KEY`) restricts routes to `admin` role.
6. **User sync** — on each authenticated request, `UsersService.upsertAuthUser()` writes/updates the user in MongoDB so roles and profile data are available locally.

Microservices do not re-verify Clerk tokens; they receive already-authenticated context from the gateway.

---

## Data Model

### Users (gateway database)

Stored in the gateway's MongoDB (`MONGO_URI_USERS`). Key fields: `clerkUserId` (unique index), `email`, `name`, `role` (`user` | `admin`), `lastSeenAt`.

### Products (catalog database)

Stored in the catalog's MongoDB (`MONGO_URI_CATALOG`). Schema is defined in `libs/rpc` and registered in the catalog's `ProductsModule`. Key fields: `sku` (unique), `name`, `description`, `price`, `status` (`DRAFT` | `ACTIVE`), `createdByClerkUserId`, optional `imageUrl`.

**Database-per-service**: users and products live in separate MongoDB databases, owned by different apps.

---

## Gateway HTTP Surface

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `GET` | `/health` | Public | Aggregated health — pings all three microservices via RMQ |
| `GET` | `/auth/me` | Required | Returns the authenticated user's context |
| `POST` | `/products` | Required | Creates a product (proxied to catalog via RMQ) |

---

## Configuration

Copy `.env.example` to `.env` and fill in the values:

```bash
cp .env.example .env
```

| Variable | Used by | Description |
|----------|---------|-------------|
| `GATEWAY_PORT` | gateway | HTTP listen port (default `3000`) |
| `RABBITMQ_HOST` | all | AMQP connection URL |
| `CATALOG_QUEUE` | gateway, catalog | Catalog queue name |
| `SEARCH_QUEUE` | gateway, search | Search queue name |
| `MEDIA_QUEUE` | gateway, media | Media queue name |
| `CLERK_PUBLISHABLE_KEY` | gateway | Clerk publishable key |
| `CLERK_SECRET_KEY` | gateway | Clerk secret key for JWT verification |
| `MONGO_URI_USERS` | gateway | MongoDB connection for users |
| `MONGO_URI_CATALOG` | catalog | MongoDB connection for products |

> **Note:** `.env.example` also lists `CATALOG_TCP_PORT`, `SEARCH_TCP_PORT`, and `MEDIA_TCP_PORT`. The current implementation uses **RabbitMQ**, not TCP transport. Those port variables are unused in the present codebase.

---

## Running Locally

### Prerequisites

- Node.js (LTS recommended)
- pnpm
- MongoDB (local or Atlas)
- RabbitMQ (local or managed)

### Install dependencies

```bash
pnpm install
```

### Start each service (separate terminals)

```bash
# Terminal 1 — Gateway (HTTP :3000)
pnpm nest start gateway --watch

# Terminal 2 — Catalog
pnpm nest start catalog --watch

# Terminal 3 — Media
pnpm nest start media --watch

# Terminal 4 — Search
pnpm nest start search --watch
```

### Verify

```bash
curl http://localhost:3000/health
```

A healthy response shows `ok: true` and ping results from catalog, media, and search.

---

## Testing

```bash
# Unit tests
pnpm test

# E2E tests (per-app configs under apps/*/test/)
pnpm test:e2e

# Coverage
pnpm test:cov
```

---

## Design Decisions

**Why a gateway + message broker?**
Decouples HTTP concerns (auth, rate limiting, API shape) from domain services. Services can be scaled, deployed, and restarted independently. RabbitMQ provides durable queues and a well-understood request/reply pattern via NestJS `ClientProxy.send()`.

**Why a shared `libs/rpc` library?**
DTOs, Mongoose schemas, and error codes are duplicated easily in microservice projects. A single library enforces one contract for `catalog.create-product` payloads and consistent error shapes end-to-end.

**Why Clerk + local user store?**
Clerk handles identity and token issuance; the gateway mirrors users into MongoDB so application-specific fields (`role`, `lastSeenAt`) are available without calling Clerk on every downstream operation.

**Why separate MongoDB databases?**
Aligns with database-per-service: the catalog service owns product data; the gateway owns user profile data. Neither service needs direct access to the other's datastore.

---

## Roadmap / Current State

| Area | Status |
|------|--------|
| Gateway HTTP + Clerk auth | Implemented |
| RabbitMQ wiring (gateway ↔ services) | Implemented |
| Catalog product CRUD (RMQ handlers) | Implemented |
| Shared RPC lib (DTOs, errors, validation) | Implemented |
| Media service | Scaffold (`service.ping` only) |
| Search service | Scaffold (`service.ping` only) |
| Product HTTP routes on gateway | Partial (`ProductsHttpController` exists; wire into `GatewayModule` to expose full REST surface) |

---

## License

UNLICENSED (private project).
