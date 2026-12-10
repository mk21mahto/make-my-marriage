# Make My Marriage

Make My Marriage is a Next.js modular monolith for collaborative Indian wedding planning.

## Architecture

- Next.js App Router and TypeScript
- Next.js Route Handlers for REST APIs
- MongoDB Atlas with Mongoose
- Server-managed sessions
- Cloudflare R2 for photograph storage
- Vercel-compatible scheduled functions

The four design documents in `docs/` are the primary sources of truth. The application is currently scaffolded only; business modules and persistence workflows are not implemented yet.

## Development

Install dependencies, copy `.env.example` to `.env.local`, configure the required values, then run:

```bash
npm run dev
```

Useful checks:

```bash
npm run typecheck
npm run lint
npm test
```
