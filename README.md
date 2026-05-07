# FinSight — Real-Time Financial Insights Dashboard

A real-time financial monitoring system that streams market data and generates AI-powered insights. Users can query markets and get grounded, live summaries and predictions with risk assessment.

> **MSIT Full-Stack Assessment 2026 — Project 5**

## Features

### Core (MVP)
- Live market data for stocks (via Finnhub)
- Natural language query interface (powered by Claude)
- Portfolio tracking with live P&L
- Price-based alerts with notifications
- Sentiment analysis on market news
- JWT-based authentication
- Real-time updates via WebSockets

### Modular extensions (drop-in later)
- Google / GitHub OAuth login
- Multi-agent system (ingestion / insight / risk / alert agents)
- Time-series forecasting (Prophet / ARIMA)
- Real-time collaboration features
- Docker deployment

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite + TailwindCSS + Recharts |
| Backend | Node.js + Express + Socket.io |
| Database | PostgreSQL (Neon) via Prisma ORM |
| Cache | In-memory (Redis-ready) |
| AI | Anthropic Claude (Sonnet 4) |
| Market Data | Finnhub API |
| News | NewsAPI |
| Hosting | Vercel (frontend) + Render (backend) |

## Project Structure

```
finsight-dashboard/
├── backend/             # Express + Socket.io API server
│   ├── prisma/          # Database schema and migrations
│   ├── src/
│   │   ├── config/      # DB and Redis config
│   │   ├── middleware/  # Auth, error handling
│   │   ├── routes/      # API route definitions
│   │   ├── controllers/ # Request handlers
│   │   ├── services/    # Finnhub, NewsAPI, Anthropic wrappers
│   │   ├── realtime/    # WebSocket server
│   │   └── utils/       # JWT helpers
│   └── server.js        # Entry point
├── frontend/            # React + Vite SPA
│   └── src/
│       ├── components/  # Reusable UI components
│       ├── pages/       # Route pages
│       ├── hooks/       # Custom React hooks
│       ├── services/    # API client
│       └── context/     # Auth context
├── SETUP.md             # Step-by-step setup guide
└── README.md            # This file
```

## Quick Start

See **[SETUP.md](./SETUP.md)** for the full step-by-step guide.

```bash
# 1. Install dependencies
cd backend && npm install
cd ../frontend && npm install

# 2. Configure environment
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
# Edit both .env files and paste your API keys

# 3. Initialize database
cd backend && npx prisma migrate dev --name init

# 4. Run both servers (in two separate terminals)
cd backend && npm run dev
cd frontend && npm run dev

# 5. Open http://localhost:5173
```

## Disclaimer

This project is for **educational purposes only**. The data and AI-generated insights provided here do not constitute financial advice. Do not make trading decisions based on this application.

## License

MIT — see LICENSE file.
