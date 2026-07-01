# Mini AI Content Assistant Dashboard

A full-stack app where a user signs up, generates AI content (blog posts, tweets,
emails, captions, …), saves it, and reviews their history.

Built with **Next.js (App Router)**, **MongoDB Atlas**, and the **OpenAI API**
(with a built-in mock fallback so it runs with zero cost/keys).

> Built for the Nebuloid Tech Studio LLP technical assessment.

## Tech Stack

| Layer     | Choice |
|-----------|--------|
| Framework | Next.js 14 (App Router, JavaScript) |
| UI        | Tailwind CSS + shadcn/ui, `next-themes`, `react-markdown` |
| Database  | MongoDB Atlas + Mongoose |
| AI        | OpenAI SDK (`gpt-4o-mini`, streaming) + mock fallback |
| Auth      | Signup/login (bcryptjs) + JWT (`jose`) session cookie |

## Getting Started

Install:
```bash
npm install
```

Create `.env` (or `.env.local`) from the example and fill in your values:
```env
MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/ai_content
OPENAI_API_KEY=            # optional — leave blank to use the mock generator
OPENAI_MODEL=gpt-4o-mini
AUTH_SECRET=any-random-string
```

Run:
```bash
npm run dev
```
Open <http://localhost:3000>, create an account on the **Sign up** tab, and you're in.

> **MongoDB `+srv` DNS note:** if you hit `querySrv ECONNREFUSED` locally, your DNS
> resolver is refusing SRV lookups — use the **standard** (non-`+srv`) connection
> string from Atlas → *Connect* → *Drivers* → "old driver version".

## API

| Method | Route           | Notes |
|--------|-----------------|-------|
| POST   | `/api/signup`   | Create account (bcrypt), set JWT cookie |
| POST   | `/api/login`    | Verify credentials, set JWT cookie |
| POST   | `/api/logout`   | Clear cookie |
| POST   | `/api/generate` | **Streams** the generated content (`text/plain`) |
| POST   | `/api/save`     | Persist a generation to MongoDB |
| GET    | `/api/history`  | The user's last 50 saved items |

## Architecture Decisions

- **One codebase, one deploy.** Next.js App Router keeps the React frontend and the
  API routes together, deploying as a single Vercel unit — no separate backend.
- **`generate` and `save` are separate, and generate streams.** Generation is a
  side-effect-free streaming call; saving is an explicit action, so the user reviews
  output before it's stored. `save` rebuilds the prompt server-side rather than
  trusting the client.
- **JWT verified at the edge.** Login issues a signed HS256 JWT in an HTTP-only
  cookie; `jose` (Web Crypto) lets `middleware.js` verify it on the Edge runtime and
  reject bad tokens before the request reaches the dashboard.
- **Mock AI fallback.** `lib/ai.js` uses OpenAI when `OPENAI_API_KEY` is set and a
  local mock otherwise, so the app always runs end-to-end.

## Deployment (Vercel + Atlas)

1. Push to GitHub and import the repo into **Vercel**.
2. Add env vars (`MONGODB_URI`, `AUTH_SECRET`, optional `OPENAI_API_KEY`) in the
   Vercel project settings.
3. In **MongoDB Atlas → Network Access**, allow `0.0.0.0/0` so Vercel can connect.
4. Deploy — Vercel gives you the live URL.
