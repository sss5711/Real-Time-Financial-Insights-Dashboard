import { z } from 'zod';
import prisma from '../config/db.js';

const alertSchema = z.object({
  symbol: z.string().min(1).max(10),
  condition: z.enum(['above', 'below']),
  targetPrice: z.number().positive(),
});

export async function listAlerts(req, res, next) {
  try {
    const alerts = await prisma.alert.findMany({
      where: { userId: req.user.id },
      orderBy: { createdAt: 'desc' },
    });
    res.json(alerts);
  } catch (err) {
    next(err);
  }
}

export async function createAlert(req, res, next) {
  try {
    const data = alertSchema.parse(req.body);
    const alert = await prisma.alert.create({
      data: {
        userId: req.user.id,
        symbol: data.symbol.toUpperCase(),
        condition: data.condition,
        targetPrice: data.targetPrice,
      },
    });
    res.status(201).json(alert);
  } catch (err) {
    if (err.name === 'ZodError') {
      return res.status(400).json({ error: 'Invalid input', details: err.errors });
    }
    next(err);
  }
}

export async function deleteAlert(req, res, next) {
  try {
    await prisma.alert.delete({
      where: { id: req.params.id, userId: req.user.id },
    });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}
