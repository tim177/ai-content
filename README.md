# Mini AI Content Assistant Dashboard

A simple full-stack app where a user logs in, generates AI-based content
(blog posts, tweets, emails, captions, …), saves it, and reviews their history.

Built with **Next.js (App Router)**, **MongoDB Atlas**, and the **OpenAI API**
(with a built-in mock fallback so it runs with zero cost/keys).

> Built for the Nebuloid Tech Studio LLP technical assessment.

---

## Features

- 🔐 **Signup + login** with bcrypt-hashed passwords; JWT session verified in Edge middleware
- ✍️ Generate content from **Content type + Topic + Tone** (dynamic prompts)
- ⚡ **Live token streaming** — the result appears word-by-word as the model writes
- 📝 Output rendered as **Markdown** (headings, bold, lists)
- 🗂️ **Tabbed dashboard** — separate Generate and History tabs
- 💾 Save generations and 🕘 view per-user history
- 🤖 OpenAI integration (SDK) with an automatic **mock fallback** (no key required)
- 🌗 Dark / light mode via `next-themes`
- 📋 Copy-to-clipboard and 📄 export as `.txt`
- ✅ Input validation + proper HTTP status codes + UI loading/error/empty states

---

## Tech Stack

| Layer     | Choice |
|-----------|--------|
| Framework | Next.js 14 (App Router, JavaScript) |
| UI        | Tailwind CSS + shadcn/ui (Radix), `next-themes`, `react-markdown` |
| Database  | MongoDB Atlas + Mongoose |
| AI        | OpenAI SDK (`gpt-4o-mini`, streaming), mock fallback |
| Auth      | Signup/login (bcryptjs) + JWT (`jose`) session cookie |

---

## Getting Started

### 1. Prerequisites
- Node.js 18+ (tested on Node 22)
- A MongoDB Atlas connection string (free tier works) — **required**, since accounts
  (signup/login) are stored in the database
- *(Optional)* An OpenAI API key — omit it to use the mock generator

### 2. Install
```bash
npm install
```

### 3. Configure environment
Copy the example file and fill in your values:
```bash
cp .env.example .env.local
```

```env
MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/ai_content
OPENAI_API_KEY=            # optional — leave blank to use the mock generator
OPENAI_MODEL=gpt-4o-mini
AUTH_SECRET=any-random-string
```

> **MongoDB `+srv` DNS note:** if you hit `querySrv ECONNREFUSED` locally, your
> machine's DNS resolver is refusing SRV lookups. Use the **standard** (non-`+srv`)
> connection string from Atlas → *Connect* → *Drivers* → "old driver version",
> which lists the shard hosts directly and skips the SRV lookup.

### 4. Run
```bash
npm run dev
```
Open <http://localhost:3000>. Create an account on the **Sign up** tab, then you're
taken straight to the dashboard.

---

## API Reference

All endpoints return JSON. Protected routes require the auth cookie (401 otherwise).

| Method | Route           | Body / Query                            | Notes |
|--------|-----------------|-----------------------------------------|-------|
| POST   | `/api/signup`   | `{ username, password }`                | Creates a user (bcrypt), sets JWT cookie |
| POST   | `/api/login`    | `{ username, password }`                | Verifies credentials, sets JWT cookie |
| POST   | `/api/logout`   | —                                       | Clears cookie |
| POST   | `/api/generate` | `{ contentType, topic, tone }`          | **Streams** `text/plain`; provider in `X-Provider` header |
| POST   | `/api/save`     | `{ contentType, topic, tone, output }`  | Persists to MongoDB (prompt rebuilt server-side) |
| GET    | `/api/history`  | —                                       | Returns the user's last 50 items |

**Status codes:** `400` validation, `401` not authenticated, `409` username taken,
`500` DB error, `502` AI failure.

---

## Project Structure

```
app/
  api/{signup,login,logout,generate,save,history}/route.js  # backend endpoints
  login/page.js          # auth screen (Login / Sign up tabs)
  dashboard/page.js      # dashboard (server) → DashboardClient
  layout.js, page.js, globals.css
components/
  DashboardClient.jsx    # tabs + header + history state (client)
  GeneratePanel.jsx      # form + streaming result + save/copy/export
  HistoryPanel.jsx       # saved-content list
  AuthForm.jsx           # login/signup tabbed form
  Markdown.jsx           # react-markdown + Tailwind Typography
  theme-provider.jsx, mode-toggle.jsx   # next-themes
  ui/                    # shadcn/ui primitives (button, card, tabs, select, …)
lib/
  db.js          # cached Mongoose connection (serverless-safe)
  ai.js          # dynamic prompt + OpenAI streaming + mock fallback
  jwt.js         # edge-safe JWT sign/verify (jose)
  auth.js        # getSessionUser() for routes/server components
  session.js     # login/signup cookie response helper
  options.js     # content-type & tone lists (shared FE/BE)
  validate.js    # shared input validation
  clientUtils.js # copy / export helpers
  utils.js       # cn() class-name merge (shadcn)
models/
  Content.js     # generated content schema
  User.js        # account schema (username + passwordHash)
middleware.js    # verifies JWT, guards /dashboard
```

---

## Architecture Decisions

- **Next.js App Router for full-stack in one codebase.** Frontend pages and
  backend API routes live together and deploy as a single Vercel unit — less
  glue, easier to reason about, simple to scale.

- **`generate` and `save` are separate endpoints.** Generation is a pure,
  side-effect-free call; saving is an explicit user action. This keeps each
  endpoint single-responsibility and lets the user review output before it lands
  in history. `save` rebuilds the prompt server-side rather than trusting the
  client, keeping the stored record consistent.

- **Streaming responses.** `/api/generate` returns a `ReadableStream` of the
  model's tokens (`stream: true`), and the client reads it incrementally so text
  appears as it's written. The mock provider streams too, so both paths behave
  identically. Output is written as Markdown and rendered with `react-markdown`.

- **AI provider abstraction with a mock fallback.** `lib/ai.js` builds the
  dynamic prompt and chooses OpenAI or a local mock based on whether
  `OPENAI_API_KEY` is set. The app therefore always runs end-to-end, and a
  different provider could be added behind the same interface.

- **Real accounts, hashed.** Signup/login store users in MongoDB with
  bcrypt-hashed passwords; login returns the same error for unknown user vs.
  wrong password to avoid leaking which usernames exist.

- **UI built from shadcn/ui + next-themes.** Accessible Radix primitives styled
  with Tailwind keep components small and consistent; theming (incl. no-flash
  SSR) is handled by `next-themes` instead of hand-rolled scripts.

- **Cached DB connection.** Serverless functions reuse warm processes; caching
  the Mongoose connection on `global` avoids exhausting the Atlas connection
  pool.

- **Shared validation & option lists.** `lib/options.js` and `lib/validate.js`
  are imported by both the API and the UI, so the frontend selectors and backend
  validation can never drift apart.

- **JWT auth verified at the edge.** Login issues a signed HS256 JWT stored in an
  HTTP-only cookie. Verification uses `jose` (Web Crypto), so the `middleware.js`
  gate runs on the Edge runtime and rejects tampered/expired tokens *before* the
  request ever reaches the dashboard — not just a cookie-presence check.

---

## Deployment (Vercel + Atlas)

1. Push this repo to GitHub.
2. Import it into **Vercel**.
3. Add the env vars (`MONGODB_URI`, `AUTH_SECRET`, optional `OPENAI_API_KEY`)
   in the Vercel project settings.
4. In **MongoDB Atlas**, allow access from anywhere (`0.0.0.0/0`) or Vercel's IPs.
5. Deploy. Vercel gives you the live URL.
