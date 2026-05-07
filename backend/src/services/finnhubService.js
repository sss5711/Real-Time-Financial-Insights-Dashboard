import axios from 'axios';
import prisma from '../config/db.js';
import { checkAlerts } from './alertService.js';

const FINNHUB_BASE = 'https://finnhub.io/api/v1';
const API_KEY = process.env.FINNHUB_API_KEY;

// In-memory cache of latest quotes
const quoteCache = new Map();

export function getCachedQuote(symbol) {
  return quoteCache.get(symbol.toUpperCase()) || null;
}

export function getAllCachedQuotes() {
  return Object.fromEntries(quoteCache);
}

/**
 * Fetch a real-time quote from Finnhub.
 * Returns: { c: current, h: high, l: low, o: open, pc: prevClose, t: timestamp }
 */
export async function fetchQuote(symbol) {
  const { data } = await axios.get(`${FINNHUB_BASE}/quote`, {
    params: { symbol: symbol.toUpperCase(), token: API_KEY },
    timeout: 8000,
  });
  return data;
}

/**
 * Fetch historical candles. Resolution: 1, 5, 15, 30, 60, D, W, M
 */
export async function fetchCandles(symbol, resolution = 'D', from, to) {
  const { data } = await axios.get(`${FINNHUB_BASE}/stock/candle`, {
    params: { symbol: symbol.toUpperCase(), resolution, from, to, token: API_KEY },
    timeout: 8000,
  });
  return data;
}

/**
 * Company profile (for display name, logo, market cap, etc.).
 */
export async function fetchProfile(symbol) {
  const { data } = await axios.get(`${FINNHUB_BASE}/stock/profile2`, {
    params: { symbol: symbol.toUpperCase(), token: API_KEY },
    timeout: 8000,
  });
  return data;
}

/**
 * Background poller — fetches quotes for the watchlist on an interval,
 * caches them, persists ticks, broadcasts to WebSocket clients,
 * and triggers alert checks.
 */
export function startMarketDataPoller(io) {
  const interval = (parseInt(process.env.POLL_INTERVAL_SECONDS, 10) || 15) * 1000;
  const watchlist = (process.env.DEFAULT_WATCHLIST || 'AAPL,MSFT,GOOGL')
    .split(',')
    .map((s) => s.trim().toUpperCase());

  console.log(`Market poller started: ${watchlist.join(', ')} @ ${interval / 1000}s`);

  const tick = async () => {
    for (const symbol of watchlist) {
      try {
        const q = await fetchQuote(symbol);
        if (!q || typeof q.c !== 'number' || q.c === 0) continue;

        const snapshot = {
          symbol,
          price: q.c,
          change: q.d,
          changePercent: q.dp,
          high: q.h,
          low: q.l,
          open: q.o,
          prevClose: q.pc,
          timestamp: new Date().toISOString(),
        };

        quoteCache.set(symbol, snapshot);
        io.to(`symbol:${symbol}`).emit('quote', snapshot);
        io.emit('quote:any', snapshot);

        // Persist tick (sampled — every poll for now)
        prisma.priceTick
          .create({ data: { symbol, price: q.c } })
          .catch((e) => console.error('Tick persist failed:', e.message));

        // Check alerts
        checkAlerts(snapshot, io).catch((e) =>
          console.error('Alert check failed:', e.message)
        );
      } catch (err) {
        console.error(`Quote fetch failed for ${symbol}:`, err.message);
      }
    }
  };

  tick();
  setInterval(tick, interval);
}
