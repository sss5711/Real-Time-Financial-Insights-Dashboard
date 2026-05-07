# FinSight — Setup Guide

Complete step-by-step instructions to get FinSight running on your machine.

## 0. Prerequisites checklist

Run these in your terminal to confirm you have everything:

```bash
node --version    # Should be v18 or higher
git --version
code --version
```

If any are missing, install:
- Node.js: https://nodejs.org/en/download
- Git: https://git-scm.com/downloads
- VS Code: https://code.visualstudio.com/download

## 1. Open the project in VS Code

```bash
cd "/Users/rishabh/Documents/Claude/Projects/dheela project/finsight-dashboard"
code .
```

## 2. Install dependencies

Open VS Code's integrated terminal (`` Ctrl+` ``) and run:

```bash
# Backend
cd backend
npm install

# Frontend (new terminal tab)
cd ../frontend
npm install
```

This will take 2-3 minutes the first time.

## 3. Configure environment variables

### Backend `.env`

```bash
cd backend
cp .env.example .env
```

Open `backend/.env` in VS Code and fill in:

| Variable | Where to get it |
|---|---|
| `DATABASE_URL` | Your Neon connection string (from Neon dashboard → Connection details) |
| `JWT_SECRET` | Run this in terminal: `openssl rand -hex 32` and paste the output |
| `FINNHUB_API_KEY` | https://finnhub.io/dashboard |
| `NEWS_API_KEY` | https://newsapi.org/account |
| `ANTHROPIC_API_KEY` | https://console.anthropic.com/settings/keys |

### Frontend `.env`

```bash
cd ../frontend
cp .env.example .env
```

The defaults work for local development — no edits needed unless your backend runs on a different port.

## 4. Initialize the database

```bash
cd ../backend
npx prisma generate
npx prisma migrate dev --name init
```

This creates all the tables in your Neon database. You can view them in [Neon's table editor](https://console.neon.tech) or by running:

```bash
npx prisma studio
```

## 5. Run the app

You need **two terminals open simultaneously**:

### Terminal 1 — Backend
```bash
cd backend
npm run dev
```

You should see:
```
FinSight backend running on http://localhost:4000
WebSocket ready on ws://localhost:4000
Market poller started: AAPL, MSFT, GOOGL, AMZN, TSLA, NVDA, META, NFLX @ 15s
```

### Terminal 2 — Frontend
```bash
cd frontend
npm run dev
```

You should see:
```
VITE v5.x.x  ready in xxx ms
➜  Local:   http://localhost:5173/
```

## 6. Open the app

Visit **http://localhost:5173** in your browser.

1. Click **Sign up** and create an account
2. You'll land on the **Dashboard** — within 15 seconds you should see live prices for the default watchlist (AAPL, MSFT, GOOGL, etc.)
3. Click any ticker to see its 30-day chart
4. Go to **Portfolio** and add a holding (e.g., AAPL, qty 10, avg cost $180)
5. Watch the live P&L update as prices tick
6. Go to **AI Chat** and ask: *"How is AAPL doing today and should I be worried?"*
7. Go to **Alerts** and create an alert (e.g., AAPL above $200) — it will trigger via WebSocket when the price hits

## 7. Push to GitHub

```bash
cd /Users/rishabh/Documents/Claude/Projects/dheela project/finsight-dashboard
git init
git add .
git commit -m "Initial commit: FinSight scaffolded"

# Create a new private repo on GitHub first, then:
git remote add origin https://github.com/YOUR_USERNAME/finsight-dashboard.git
git branch -M main
git push -u origin main
```

⚠️ **Verify `.env` is NOT in your commit** — it should be excluded by `.gitignore`. Run `git status` and confirm `backend/.env` and `frontend/.env` are not listed.

## 8. Deploy (when ready)

### Frontend → Vercel
1. Go to https://vercel.com/new
2. Import your GitHub repo
3. **Root directory**: `frontend`
4. **Framework**: Vite (auto-detected)
5. Add env var: `VITE_API_URL=https://your-render-backend.onrender.com`
6. Deploy

### Backend → Render
1. Go to https://dashboard.render.com/new/web
2. Connect your GitHub repo
3. **Root directory**: `backend`
4. **Build command**: `npm install && npx prisma generate`
5. **Start command**: `npm start`
6. Add all env vars from your local `backend/.env`
7. Update `FRONTEND_URL` to your Vercel URL
8. Deploy

## Troubleshooting

| Problem | Fix |
|---|---|
| `Cannot connect to database` | Check `DATABASE_URL` — make sure it ends with `?sslmode=require` |
| `FINNHUB_API_KEY not set` warning | You forgot to paste your key into `backend/.env` |
| WebSocket shows "Disconnected" | Backend isn't running or CORS mismatch — check `FRONTEND_URL` matches your Vite URL |
| `npm install` errors on `bcryptjs` | Try `npm install --build-from-source` |
| Prisma migration fails | Drop and recreate: `npx prisma migrate reset` |

## What's next (modular extensions)

When you're ready to add the "good to have" features:

- **OAuth login**: Add `passport.js` + `passport-google-oauth20` to `backend/src/middleware/`
- **Multi-agent system**: Create `backend/src/agents/` with separate ingestion/analysis/risk/alert classes
- **Forecasting**: Add a Python microservice using Prophet, expose via `/api/forecast/:symbol`
- **Docker**: Add `Dockerfile`s and a root `docker-compose.yml`
- **Real-time collab**: Use Socket.io rooms (`portfolio:userId`) for shared portfolios

The codebase is structured to absorb these without rewrites.
