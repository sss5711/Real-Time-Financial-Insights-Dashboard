import { z } from 'zod';
import prisma from '../config/db.js';
import { generateInsight, analyzeSentiment } from '../services/anthropicService.js';
import { getCachedQuote, getAllCachedQuotes } from '../services/finnhubService.js';
import { fetchNews } from '../services/newsService.js';

const querySchema = z.object({
  query: z.string().min(3).max(1000),
  symbols: z.array(z.string()).optional(),
});

export async function ask(req, res, next) {
  try {
    const { query, symbols = [] } = querySchema.parse(req.body);

    // Build grounding context
    const quotes = symbols.length
      ? Object.fromEntries(symbols.map((s) => [s.toUpperCase(), getCachedQuote(s)]))
      : getAllCachedQuotes();

    // Pull news for the first relevant symbol (or general market)
    const newsQuery = symbols[0] || 'stock market';
    const news = await fetchNews(newsQuery, 5);

    // User's portfolio
    const holdings = await prisma.holding.findMany({
      where: { userId: req.user.id },
    });

    const context = {
      quotes,
      news: news.articles,
      portfolio: holdings.map((h) => ({
        symbol: h.symbol,
        quantity: h.quantity,
        avgCost: h.avgCost,
      })),
    };

    const result = await generateInsight(query, context);

    // Persist conversation
    await prisma.queryLog.create({
      data: {
        userId: req.user.id,
        query,
        response: result.response,
      },
    });

    res.json(result);
  } catch (err) {
    if (err.name === 'ZodError') {
      return res.status(400).json({ error: 'Invalid input', details: err.errors });
    }
    next(err);
  }
}

export async function sentiment(req, res, next) {
  try {
    const { symbol } = req.params;
    const news = await fetchNews(symbol, 8);
    const headlines = news.articles.map((a) => a.title).filter(Boolean);
    const result = await analyzeSentiment(headlines);
    res.json({ symbol: symbol.toUpperCase(), ...result, sampleHeadlines: headlines });
  } catch (err) {
    next(err);
  }
}

export async function history(req, res, next) {
  try {
    const logs = await prisma.queryLog.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    res.json(logs);
  } catch (err) {
    next(err);
  }
}
