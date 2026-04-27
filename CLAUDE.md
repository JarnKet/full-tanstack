# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm dev        # Start dev server on port 3000
pnpm build      # Production build
pnpm preview    # Preview production build locally
pnpm test       # Run Vitest tests
pnpm deploy     # Build and deploy to Cloudflare Workers
```

Package manager is **pnpm**.

## Architecture

**TanStack Start** full-stack React app with SSR, deployed to Cloudflare Workers.

**Key tech:** React 19, TanStack Router (file-based routing), TanStack Query (server state), Tailwind CSS 4, Vite 8, TypeScript, Vitest.

### Routing

Routes live in `src/routes/`. TanStack Router uses file-based routing — adding a file there creates a new route. Each route file uses `createFileRoute()` and exports a `Route` object.

- `src/routes/__root.tsx` — root shell layout (Header, Footer, Devtools)
- `src/routeTree.gen.ts` — **auto-generated, never edit manually**; regenerates when route files change

### Data Fetching

TanStack Query is integrated at the router level for SSR. `QueryClient` is created in `src/integrations/tanstack-query/root-provider.tsx` and injected into router context. Route `loader` functions can pre-fetch queries before rendering.

### Theming

Three-mode (light/dark/auto) theme system. CSS custom properties are defined in `src/styles.css`. Theme state persists to `localStorage`. An inline script in the root prevents flash on load.

### TypeScript Path Aliases

Both `#/*` and `@/*` map to `./src/*`.

### Cloudflare Deployment

`wrangler.jsonc` configures Cloudflare Workers deployment. The Cloudflare Vite plugin targets the `ssr` vite environment.

## Demos

All demos live under `src/routes/demo/`. A hub page at `/demo` links to all of them.

| Route | Library | Package |
|---|---|---|
| `/demo/tanstack-query` | Query | `@tanstack/react-query` |
| `/demo/tanstack-table` | Table | `@tanstack/react-table` |
| `/demo/tanstack-form` | Form | `@tanstack/react-form` |
| `/demo/tanstack-store` | Store | `@tanstack/store` + `@tanstack/react-store` |
| `/demo/tanstack-db` | DB | `@tanstack/db` + `@tanstack/react-db` |
| `/demo/tanstack-virtual` | Virtual | `@tanstack/react-virtual` |
| `/demo/tanstack-pacer` | Pacer | `@tanstack/pacer` + `@tanstack/react-pacer` |
| `/demo/tanstack-router` | Router | `@tanstack/react-router` (already installed) |
| `/demo/tanstack-hotkeys` | Hotkeys | native browser keyboard events |
| `/demo/tanstack-ai` | AI | mock streaming (no external API) |

## Testing

Vitest with jsdom and `@testing-library/react`. No test files exist yet — the infrastructure is in place.
