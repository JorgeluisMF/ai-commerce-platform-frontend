# AI Commerce — Frontend

React SPA (Vite + TypeScript) for the AI Commerce Platform.

## Requirements

- Node.js (npm, pnpm, or yarn)

## Setup

```bash
npm install
copy .env.example .env
```

Environment variables:

- `VITE_API_BASE_URL` — API base URL (for example: `http://localhost:8000/api/v1`)
- `VITE_API_ORIGIN` — API server origin **without** `/api/v1`, used to resolve `/media/...` paths (for example: `http://localhost:8000`)

## Development

```bash
npm run dev
```

Runs at `http://localhost:5173`.  
Make sure the backend API is running.

## Build

```bash
npm run build
npm run preview
```

## Architecture

- `src/app/` — router, layouts, and providers (React Query, theme, session bootstrap)
- `src/features/` — domain modules: auth, products, cart, orders, rag
- `src/shared/` — base UI, hooks, types, and utilities
- `src/services/` — Axios API client (`api.ts`) with 401 refresh flow plus resource services

Session model:
- `access_token` is stored in Zustand
- `refresh_token` is stored in `sessionStorage` (temporary approach until backend cookie-based refresh is used)
