# VeriFeed

Zero-cost React web application that lists real-time news from direct RSS feeds and validates clicked headlines using Gemini API (Google Search grounding) assisted by Jina AI Grounding (g.jina.ai) for cross-checking, deployed behind Nginx.

## Architecture

- `client/` — React (Vite + TypeScript), Tailwind CSS, IndexedDB TTL cache (`idb-keyval`).
- `server/` — Node/Express proxy. Never exposes API keys to the browser.
- `docker/` — production Nginx config serving the SPA and proxying `/api/` to the API.
- `Dockerfile` (multi-stage) + `docker-compose.yml` — single-host zero-cost deployment.

## Git branches (each cut from `main`, commit cleanly)

| Branch | Feature |
|--------|---------|
| `feat/app-shell-cache` | Vite + TS scaffold, Tailwind, IndexedDB TTL cache, `.env.example` |
| `feat/rss-feed-ingest` | Express proxy, RSS parser/normalizer, caching, client RSS helpers |
| `feat/ai-grounding-engine` | Gemini + Jina server routes, dedup, rate-limit, graceful degradation |
| `feat/verdict-ui-citations` | Responsive UI: feed list, search/filter, drawer, verdict badge, citations, suggestions, cached indicators |
| `feat/nginx-deploy-config` | Multi-stage Dockerfile, `nginx.conf`, `docker-compose.yml` |

Each feature branch is cumulative (includes prior features) so every PR is independently reviewable and mergeable into `main`.

## Setup (local development)

### 1. Client
```sh
cd client
cp .env.example .env.local   # edit VITE_API_BASE_URL if needed
npm install
npm run dev                  # http://localhost:5173
npm run test                 # vitest
npm run lint                 # eslint
npm run build                # tsc + vite build
npm run preview              # preview production build
```

### 2. Server (API proxy)
```sh
cd server
cp .env.example .env         # fill GEMINI_API_KEY / JINA_API_KEY (server-side only)
npm install
npm start                    # http://localhost:4000
npm test                     # vitest (RSS parsing, verdict normalization)
```

### 3. Docker (single-host zero-cost deployment)
```sh
cp server/.env.example server/.env   # fill API keys
docker compose up --build
# web: http://localhost (nginx SPA + /api proxy)
# api: http://localhost:4000
docker compose down
```

## Nginx verification commands

```sh
# 1. Config test
docker compose exec web nginx -t

# 2. SPA routing falls back to index.html
curl -I http://localhost/any-route
# expect HTTP/1.1 200 and Content-Type: text/html

# 3. /api proxied to backend
curl http://localhost/api/health
# expect {"status":"ok","service":"verifeed-server"}

# 4. Static assets cached 1 year, immutable
curl -I http://localhost/assets/index-*.js
# expect Cache-Control: public, immutable; Expires 1 year

# 5. Direct nginx config test (outside compose)
nginx -t -c /etc/nginx/conf.d/default.conf
```

## Quality gates

- Zero paid cloud dependencies; runs locally or on a single free/low-cost VPS with Nginx.
- No secrets committed: `.env` is gitignored; only `.env.example` is tracked.
- Input validation on all endpoints; malformed RSS and partial AI JSON handled safely.
- Strict request deduplication + rate-limit handling; graceful degradation when a key is missing or rate-limited.
- Unit tests for RSS parsing, cache TTL, and verdict normalization.
- `npm run lint`, `tsc --noEmit`, and `npm test` must pass before merging any branch.

## Branch PR checklist

- [ ] Branch cut from `develop` (e.g. `git checkout -b feat/NAME develop`)
- [ ] Feature implemented per branch scope (see table above)
- [ ] Unit tests added/passing (`npm test` in client and/or server)
- [ ] `npm run lint` passes; `tsc --noEmit` passes (client)
- [ ] `.env` never committed; only `.env.example` tracked
- [ ] Input validation + graceful degradation for missing/rate-limited keys
- [ ] Commit message follows repo style (`feat(scope): description`)
- [ ] PR description summarizes changes, links branch, notes dependencies on prior branches
- [ ] Nginx verification commands pass (for `feat/nginx-deploy-config`)
