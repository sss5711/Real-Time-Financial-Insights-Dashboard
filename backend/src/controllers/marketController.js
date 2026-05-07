import {
  fetchQuote,
  fetchCandles,
  fetchProfile,
  getCachedQuote,
  getAllCachedQuotes,
} from '../services/finnhubService.js';
import { fetchNews } from '../services/newsService.js';

export async function getQuote(req, res, next) {
  try {
    const { symbol } = req.params;
    // Prefer cached quote (faster + saves API quota)
    const cached = getCachedQuote(symbol);
    if (cached) return res.json(cached);

    const data = await fetchQuote(symbol);
    res.json({
      symbol: symbol.toUpperCase(),
      price: data.c,
      change: data.d,
      changePercent: data.dp,
      high: data.h,
      low: data.l,
      open: data.o,
      prevClose: data.pc,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    next(err);
  }
}

export async function getAllQuotes(req, res) {
  res.json(getAllCachedQuotes());
}

export async function getCandles(req, res, next) {
  try {
    const { symbol } = req.params;
    const { resolution = 'D', days = 30 } = req.query;
    const to = Math.floor(Date.now() / 1000);
    const from = to - parseInt(days, 10) * 24 * 60 * 60;
    const data = await fetchCandles(symbol, resolution, from, to);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function getProfile(req, res, next) {
  try {
    const data = await fetchProfile(req.params.symbol);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

export async function getNews(req, res, next) {
  try {
    const { symbol } = req.params;
    const data = await fetchNews(symbol, 8);
    res.json(data);
  } catch (err) {
    next(err);
  }
}
