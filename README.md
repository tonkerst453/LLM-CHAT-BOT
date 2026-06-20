# AI Chat App

An elegant LLM chat application: React + Vite frontend, Express + tRPC backend,
Drizzle ORM (MySQL), with multi-conversation support, custom system prompts and
context-window management.

This build runs **standalone** — it does not require the Manus platform. It ships
with a built-in local login and points at any OpenAI-compatible LLM endpoint.

## Features

- Multiple independent conversations with persisted message history
- Customizable per-conversation system prompts
- Heuristic token counting + context-window trimming
- Animated UI: interactive particle/aurora background and animated buttons

## Prerequisites

- Node.js 20+ and [pnpm](https://pnpm.io/)
- A MySQL 8 database (a one-line Docker command is provided below)
- An OpenAI-compatible LLM API key (e.g. OpenAI) for chat responses

## Setup

```bash
# 1. Install dependencies
pnpm install

# 2. Start a local MySQL (or point DATABASE_URL at your own)
docker run -d --name chatdb \
  -e MYSQL_ROOT_PASSWORD=root -e MYSQL_DATABASE=aichat \
  -p 3306:3306 mysql:8

# 3. Configure environment
cp .env.example .env
#   - set JWT_SECRET to any random string
#   - set BUILT_IN_FORGE_API_URL + BUILT_IN_FORGE_API_KEY for your LLM
#   - (leave OAUTH_SERVER_URL empty to use built-in local login)

# 4. Apply database migrations
pnpm db:push

# 5. Run the dev server
pnpm dev
```

Open http://localhost:3000 and click **Login** / **Get Started** — the built-in
local login signs you in instantly when no external OAuth portal is configured.

## Scripts

| Command         | Description                              |
| --------------- | ---------------------------------------- |
| `pnpm dev`      | Start the dev server (Vite + API)        |
| `pnpm build`    | Production build (client + server)        |
| `pnpm start`    | Run the production build                  |
| `pnpm check`    | TypeScript type-check                     |
| `pnpm test`     | Run the test suite (requires DATABASE_URL)|
| `pnpm db:push`  | Generate + apply database migrations      |

## Authentication

When `OAUTH_SERVER_URL` / `VITE_OAUTH_PORTAL_URL` are empty, the app exposes a
built-in `/api/auth/local-login` route that signs in a single local user. Set
those variables (and provide the Manus OAuth credentials) to use the real OAuth
flow instead. Set `ENABLE_LOCAL_AUTH=true|false` to override the auto-detection.
