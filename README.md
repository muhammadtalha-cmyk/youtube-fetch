# ReelFetch AI

A YouTube downloader built on Next.js App Router — UI in React/TypeScript/Tailwind/Framer Motion,
backend as Next.js Route Handlers, deployable as a single project to Vercel.

## Scope note (read before deploying)

This only talks to one provider: the Video Download API (`p.savenow.to`), and that
provider's documented support is YouTube-only. The UI intentionally does **not** claim
support for Instagram/TikTok/Facebook/X — if you want those, you'd need to add and wire
up separate providers for each; nothing here does that today.

Subtitle language selection is a curated searchable list, not a per-video "detected
languages" dropdown — the provider doesn't expose a discovery endpoint for that, so the
list is a convenience for typing a code faster, not a claim about what a given video has.

## Stack

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS
- Framer Motion
- Lucide React icons
- Route Handlers under `app/api/*` replace the old Flask backend 1:1

## Getting started

```bash
npm install
cp .env.local.example .env.local   # then fill in VIDEO_DOWNLOAD_API_KEY
npm run dev
```

Open http://localhost:3000.

## Environment variables

Set these in `.env.local` (never commit this file):

| Variable | Default | Notes |
|---|---|---|
| `VIDEO_DOWNLOAD_API_KEY` | — | required |
| `VIDEO_DOWNLOAD_API_HOST` | `p.savenow.to` | provider host |
| `VIDEO_DOWNLOAD_API_SCHEME` | `https` | |
| `REQUEST_TIMEOUT_MS` | `15000` | per-request timeout |
| `POLL_INTERVAL_MS` | `1500` | progress poll interval |
| `POLL_MAX_ATTEMPTS` | `120` | ~3 min ceiling per job |

On Vercel: Project Settings → Environment Variables, add the same keys, redeploy.

## API routes (parity with the old Flask endpoints)

| Old Flask route | New route |
|---|---|
| `GET /api/health` | `GET /api/health` |
| `POST /api/fetch` | `POST /api/fetch` |
| `POST /api/fetch/v2` | `POST /api/fetch/v2` |
| `GET /api/progress/<job_id>` | `GET /api/progress/[jobId]` |
| `POST /api/subtitles` | `POST /api/subtitles` |
| `POST /api/subtitles/progress` | `POST /api/subtitles/progress` |

Request/response JSON shapes are unchanged from the original service layer — only the
runtime changed (Flask → Route Handlers), not the contract.

## Known open item carried over from the Flask version

MP4 clip trimming (`start_time`/`end_time` on `/ajax/download.php`) is still unverified
against the live provider — see the previous project's README for the `curl` commands
used to test it. That test is still outstanding; nothing here fakes a fix.

## Deploying to Vercel

```bash
npm i -g vercel   # if you don't have it
vercel
```

Or connect the repo in the Vercel dashboard. No other services (Flask, Express, Render,
Railway) are needed — this is the entire app.
