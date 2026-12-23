# VeriFeed

**Student Name:** Ronald Gosso  
**Registration Number:** 25050513176  
**Year:** 7-2  
**Programme:** Higher Diploma in Computer Science  

Zero-cost React web application that lists real-time news from direct RSS feeds and validates clicked headlines using Gemini API (Google Search grounding) assisted by Tavily AI search (tavily.com) for cross-checking, deployed on Vercel.

## Architecture

- `client/` — React (Vite + TypeScript), Tailwind CSS, IndexedDB TTL cache (`idb-keyval`).
- `api/` — Vercel serverless functions (health, RSS feeds/source, AI validate). Never exposes API keys to the browser.
- `vercel.json` — Vercel routing: SPA fallback + `/api/` proxy to serverless functions.

## Git branches (each cut from `main`, commit cleanly)

| Branch | Feature |
|--------|---------|
| `feat/app-shell-cache` | Vite + TS scaffold, Tailwind, IndexedDB TTL cache, `.env.example` |
| `feat/rss-feed-ingest` | RSS parser/normalizer, caching, client RSS helpers, API routes |
| `feat/ai-grounding-engine` | Gemini + Tavily server routes, dedup, rate-limit, graceful degradation |
| `feat/verdict-ui-citations` | Responsive UI: feed list, search/filter, drawer, verdict badge, citations, suggestions, cached indicators |
| `feat/nginx-deploy-config` | Vercel deployment config (`vercel.json`, serverless functions, root `package.json`) |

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

### 2. Local server (Express, for local dev only — Vercel uses `api/`)
```sh
cd server
cp .env.example .env         # fill GEMINI_API_KEY / TAVILY_API_KEY (server-side only)
npm install
npm start                    # http://localhost:4000
npm test                     # vitest (RSS parsing, verdict normalization)
```

## Vercel deployment (zero-cost, no VPS)

### 1. Push to GitHub
```sh
git add -A
git commit -m "Prepare Vercel deployment with Tavily grounding"
git push origin develop
```

### 2. Import in Vercel
- Go to https://vercel.com/dashboard → Add New → Project
- Import the `ronaldgosso/veriFeed` repository
- Framework preset: **Other**
- Build command: `cd client && npm install && npm run build`
- Output directory: `client/dist`
- Install Command: `npm install` (root `package.json` installs `rss-parser` for serverless functions)
- Click **Deploy**

### 3. Set environment variables
In the Vercel dashboard → Project Settings → Environment Variables, add (Production):

| Variable | Value |
|----------|-------|
| `VITE_API_BASE_URL` | `/api` |
| `GEMINI_API_KEY` | Get free key at https://makersuite.google.com/app/apikey |
| `GEMINI_MODEL` | `gemini-1.5-flash-latest` |
| `TAVILY_API_KEY` | Get free key at https://tavily.com/ |

These are server-side only — never exposed to the React bundle.

### 4. Verify deployment
```sh
# Health check
curl https://your-project.vercel.app/api/health
# expect {"status":"ok","service":"verifeed-server"}

# RSS feeds
curl https://your-project.vercel.app/api/rss/feeds | head -c 300

# SPA fallback (client-side routing)
curl -I https://your-project.vercel.app/any-route
# expect HTTP/1.1 200 + Content-Type: text/html
```

Open `https://your-project.vercel.app` — load feeds, click **Validate**, confirm verdict drawer shows provider, confidence, citations, and Tavily search suggestions.

## Quality gates

- Zero paid cloud dependencies; runs on Vercel Hobby (free) tier.
- No secrets committed: `.env` is gitignored; only `.env.example` is tracked.
- API keys (`GEMINI_API_KEY`, `TAVILY_API_KEY`) set in Vercel dashboard only.
- Input validation on all endpoints; malformed RSS and partial AI JSON handled safely.
- Graceful degradation when Gemini or Tavily keys are missing or rate-limited.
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
- [ ] Vercel deployment verification commands pass
