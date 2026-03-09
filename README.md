# Jaya Janardhana Project Overview

## Current project structure

### `sa-pooja-frontendd`

This is the existing frontend application.

- `App.tsx`: app shell, router wrapper, navbar, footer
- `router/`: route definitions
- `pages/`: screen-level React pages
- `components/`: reusable UI components
- `context/`: app state and auth state
- `services/`: frontend service layer
- `data/`: hardcoded product and vertical data
- `lib/supabase.ts`: Supabase client setup
- `public/`, `src/assets/`: images and static assets

Important note: this frontend currently uses a mixed data strategy:

- `context/AuthContext.tsx` uses Supabase auth
- `services/orderService.ts` and `services/productService.ts` use Supabase tables
- `services/backendService.ts` is still a localStorage mock backend
- `context/AppContext.tsx` still uses static product constants and the mock backend fallback

### `backend`

This is the new Node.js + MongoDB backend scaffold.

- `src/config`: environment variables and MongoDB connection
- `src/models`: MongoDB schemas for users, products, and orders
- `src/controllers`: business logic per API area
- `src/routes`: REST endpoints
- `src/middleware`: auth and error handling
- `src/data`: seed data
- `src/scripts`: database seed script

## How to run the project

### Frontend

From `sa-pooja-frontendd`:

```bash
npm install
npm run dev
```

Default Vite URL:

```text
http://localhost:5173
```

The frontend also expects Supabase environment variables if you keep using the current auth and order code.

### Backend

From `backend`:

```bash
npm install
```

Create `.env` from `.env.example`, then run:

```bash
npm run dev
```

Default backend URL:

```text
http://localhost:5000
```

Health check:

```text
GET /api/health
```

## MongoDB database

Use either:

- Local MongoDB: `mongodb://127.0.0.1:27017/jaya_janardhana`
- MongoDB Atlas: your Atlas connection string

MongoDB creates the `jaya_janardhana` database automatically when the backend connects and stores data.

To seed sample products:

```bash
npm run seed
```

## Recommended next integration step

Replace the frontend localStorage mock in `services/backendService.ts` and the Supabase-dependent order/product calls with API calls to the new `backend` service, so the project uses one backend consistently.
