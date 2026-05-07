import { verifyToken } from '../utils/jwt.js';
import { getAllCachedQuotes } from '../services/finnhubService.js';

export function initWebSocket(io) {
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(); // allow unauthenticated browsing

    try {
      const payload = verifyToken(token);
      socket.userId = payload.sub;
      socket.userEmail = payload.email;
    } catch {
      // ignore invalid tokens; connect as guest
    }
    next();
  });

  io.on('connection', (socket) => {
    console.log(`WS connected: ${socket.id}${socket.userId ? ` (user ${socket.userId})` : ' (guest)'}`);

    if (socket.userId) {
      socket.join(`user:${socket.userId}`);
    }

    // Send initial snapshot of all cached quotes
    socket.emit('quotes:snapshot', getAllCachedQuotes());

    socket.on('subscribe:symbol', (symbol) => {
      if (typeof symbol === 'string') {
        socket.join(`symbol:${symbol.toUpperCase()}`);
      }
    });

    socket.on('unsubscribe:symbol', (symbol) => {
      if (typeof symbol === 'string') {
        socket.leave(`symbol:${symbol.toUpperCase()}`);
      }
    });

    socket.on('disconnect', () => {
      console.log(`WS disconnected: ${socket.id}`);
    });
  });
}
