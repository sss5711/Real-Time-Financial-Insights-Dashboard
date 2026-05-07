import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { createServer } from 'http';
import { Server as SocketServer } from 'socket.io';
import rateLimit from 'express-rate-limit';
import passport from './src/middleware/passport.js';

import authRoutes from './src/routes/auth.js';
import marketRoutes from './src/routes/market.js';
import portfolioRoutes from './src/routes/portfolio.js';
import aiRoutes from './src/routes/ai.js';
import alertRoutes from './src/routes/alerts.js';
import { errorHandler } from './src/middleware/errorHandler.js';
import { initWebSocket } from './src/realtime/websocket.js';
import { startMarketDataPoller } from './src/services/finnhubService.js';

const PORT = process.env.PORT || 4000;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

const app = express();
const httpServer = createServer(app);

// ----- Middleware -----
app.use(cors({ origin: FRONTEND_URL, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(passport.initialize());

const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 120,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', limiter);

// ----- Health check -----
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ----- Routes -----
app.use('/api/auth', authRoutes);
app.use('/api/market', marketRoutes);
app.use('/api/portfolio', portfolioRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/alerts', alertRoutes);

// ----- Error handler -----
app.use(errorHandler);

// ----- WebSocket -----
const io = new SocketServer(httpServer, {
  cors: { origin: FRONTEND_URL, credentials: true },
});
initWebSocket(io);

// ----- Start -----
httpServer.listen(PORT, () => {
  console.log(`FinSight backend running on http://localhost:${PORT}`);
  console.log(`WebSocket ready on ws://localhost:${PORT}`);

  if (process.env.FINNHUB_API_KEY && process.env.FINNHUB_API_KEY !== 'your_finnhub_key_here') {
    startMarketDataPoller(io);
  } else {
    console.warn('FINNHUB_API_KEY not set — market data polling disabled');
  }
});
