# Project Structure — FinSight Dashboard

A complete map of every file in the project, organized by layer with a one-line description for each.

## Folder layout

```
finsight-dashboard/
├── README.md                     # Project overview + quick start
├── SETUP.md                      # Step-by-step run instructions
├── PROJECT_STRUCTURE.md          # This file — map of every file
├── .gitignore                    # Files Git should ignore (.env, node_modules)
│
├── backend/                      # Node.js + Express + Socket.io API
│   ├── package.json              # Backend dependencies
│   ├── package-lock.json         # Pinned dependency versions
│   ├── server.js                 # Backend entry point
│   ├── .env                      # Your API keys (NOT committed)
│   ├── .env.example              # Template for .env
│   │
│   ├── prisma/
│   │   ├── schema.prisma         # Database schema (User, Holding, Alert, etc.)
│   │   └── migrations/           # Auto-generated DB migrations
│   │
│   └── src/
│       ├── config/
│       │   └── db.js             # Prisma client singleton
│       │
│       ├── middleware/
│       │   ├── auth.js           # JWT verification middleware
│       │   ├── errorHandler.js   # Centralized error responses
│       │   └── passport.js       # Google OAuth strategy
│       │
│       ├── routes/
│       │   ├── auth.js           # Signup/login/Google OAuth endpoints
│       │   ├── market.js         # Quotes, candles, news, profile
│       │   ├── portfolio.js      # Holdings CRUD
│       │   ├── ai.js             # AI chat + sentiment + history
│       │   └── alerts.js         # Alerts CRUD
│       │
│       ├── controllers/
│       │   ├── authController.js     # Signup/login logic
│       │   ├── marketController.js   # Market data handlers
│       │   ├── portfolioController.js # Portfolio + live P&L
│       │   ├── aiController.js       # AI Q&A with grounded context
│       │   └── alertsController.js   # Alert management
│       │
│       ├── services/
│       │   ├── finnhubService.js     # Market data poller (Finnhub)
│       │   ├── newsService.js        # NewsAPI wrapper
│       │   ├── anthropicService.js   # LLM (Groq + Anthropic dual-provider)
│       │   └── alertService.js       # Alert checker (fires on price match)
│       │
│       ├── realtime/
│       │   └── websocket.js          # Socket.io server (live quotes + alerts)
│       │
│       └── utils/
│           └── jwt.js                # JWT sign/verify helpers
│
└── frontend/                     # React + Vite + Tailwind SPA
    ├── package.json              # Frontend dependencies
    ├── package-lock.json         # Pinned dependency versions
    ├── index.html                # Vite entry HTML
    ├── vite.config.js            # Vite config (port 5173, React plugin)
    ├── tailwind.config.js        # Tailwind theme + content paths
    ├── postcss.config.js         # PostCSS plugins (Tailwind + autoprefixer)
    ├── .env                      # Frontend env vars (API URL)
    ├── .env.example              # Template for .env
    │
    └── src/
        ├── main.jsx              # React root + providers
        ├── App.jsx               # Routes + ProtectedRoute logic
        ├── index.css             # Tailwind base styles
        │
        ├── components/
        │   └── Layout.jsx        # Sidebar + header for all logged-in pages
        │
        ├── pages/
        │   ├── Login.jsx         # Login form + Google sign-in
        │   ├── Signup.jsx        # Signup form + Google sign-up
        │   ├── AuthCallback.jsx  # Handles OAuth redirect, stores token
        │   ├── Dashboard.jsx     # Live market cards + 30d chart
        │   ├── Portfolio.jsx     # Holdings table + live P&L
        │   ├── Chat.jsx          # Natural-language AI Q&A
        │   └── Alerts.jsx        # Price alert CRUD + live triggers
        │
        ├── hooks/
        │   └── useWebSocket.js   # Socket.io client hook (quotes + alerts)
        │
        ├── context/
        │   └── AuthContext.jsx   # User session state (login/logout/refresh)
        │
        └── services/
            └── api.js            # Axios client + typed endpoints
```

## Quick reference — where to find what

| Want to … | Look at |
|---|---|
| Add a new API endpoint | `backend/src/routes/*.js` + `backend/src/controllers/*.js` |
| Change the LLM prompt | `backend/src/services/anthropicService.js` (SYSTEM_PROMPT) |
| Change the watchlist | `backend/.env` → `DEFAULT_WATCHLIST` |
| Change polling frequency | `backend/.env` → `POLL_INTERVAL_SECONDS` |
| Add a database table | `backend/prisma/schema.prisma`, then `npx prisma migrate dev` |
| Add a new page | `frontend/src/pages/NewPage.jsx` + register in `App.jsx` |
| Style a component | Use Tailwind classes; theme in `tailwind.config.js` |
| Change colors | `tailwind.config.js` → `theme.extend.colors` |
| Add a new env var | `backend/.env` AND `backend/.env.example` |

## Files counted by layer

| Layer | Count | Files |
|---|---|---|
| Root docs | 4 | README, SETUP, PROJECT_STRUCTURE, .gitignore |
| Backend config | 3 | package.json, server.js, .env.example |
| Backend Prisma | 1 | schema.prisma |
| Backend middleware | 3 | auth, errorHandler, passport |
| Backend routes | 5 | auth, market, portfolio, ai, alerts |
| Backend controllers | 5 | matching the routes |
| Backend services | 4 | finnhub, news, anthropic, alert |
| Backend realtime | 1 | websocket |
| Backend utils + config | 2 | jwt, db |
| Frontend config | 5 | package.json, vite, tailwind, postcss, index.html |
| Frontend root | 3 | main, App, index.css |
| Frontend components | 1 | Layout |
| Frontend pages | 7 | Login, Signup, AuthCallback, Dashboard, Portfolio, Chat, Alerts |
| Frontend hooks/context/services | 3 | useWebSocket, AuthContext, api |
| **Total source files** | **~47** | |

## How a typical request flows

Example: User asks AI "How is AAPL doing today?"

```
Browser (Chat.jsx)
   │  POST /api/ai/ask  { query, symbols: ['AAPL'] }
   ▼
api.js (axios with JWT) ──► backend/src/routes/ai.js
                              │  requireAuth middleware → JWT verified
                              ▼
                            aiController.ask()
                              │  pulls cached quotes (finnhubService)
                              │  pulls news (newsService)
                              │  pulls portfolio (Prisma → Postgres)
                              │  calls LLM (anthropicService → Groq)
                              ▼
                            QueryLog.create() (audit trail)
                              ▼
                            Response { response, grounded, model }
   ▲
   │  rendered in <Chat /> message list
Browser
```
