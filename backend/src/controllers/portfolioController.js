import { z } from 'zod';
import prisma from '../config/db.js';
import { getCachedQuote } from '../services/finnhubService.js';

const holdingSchema = z.object({
  symbol: z.string().min(1).max(10),
  quantity: z.number().positive(),
  avgCost: z.number().positive(),
});

export async function listHoldings(req, res, next) {
  try {
    const holdings = await prisma.holding.findMany({
      where: { userId: req.user.id },
      orderBy: { symbol: 'asc' },
    });

    // Enrich with live prices
    const enriched = holdings.map((h) => {
      const quote = getCachedQuote(h.symbol);
      const currentPrice = quote?.price ?? null;
      const marketValue = currentPrice ? currentPrice * h.quantity : null;
      const costBasis = h.avgCost * h.quantity;
      const unrealizedPL = marketValue !== null ? marketValue - costBasis : null;
      const unrealizedPLPercent =
        unrealizedPL !== null ? (unrealizedPL / costBasis) * 100 : null;

      return {
        ...h,
        currentPrice,
        marketValue,
        costBasis,
        unrealizedPL,
        unrealizedPLPercent,
      };
    });

    const totalValue = enriched.reduce((sum, h) => sum + (h.marketValue || 0), 0);
    const totalCost = enriched.reduce((sum, h) => sum + h.costBasis, 0);
    const totalPL = totalValue - totalCost;

    res.json({
      holdings: enriched,
      summary: {
        totalValue,
        totalCost,
        totalPL,
        totalPLPercent: totalCost > 0 ? (totalPL / totalCost) * 100 : 0,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function addHolding(req, res, next) {
  try {
    const data = holdingSchema.parse(req.body);
    const symbol = data.symbol.toUpperCase();

    const holding = await prisma.holding.upsert({
      where: { userId_symbol: { userId: req.user.id, symbol } },
      update: { quantity: data.quantity, avgCost: data.avgCost },
      create: { userId: req.user.id, symbol, quantity: data.quantity, avgCost: data.avgCost },
    });

    res.status(201).json(holding);
  } catch (err) {
    if (err.name === 'ZodError') {
      return res.status(400).json({ error: 'Invalid input', details: err.errors });
    }
    next(err);
  }
}

export async function deleteHolding(req, res, next) {
  try {
    await prisma.holding.delete({
      where: { id: req.params.id, userId: req.user.id },
    });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}
