import prisma from '../config/db.js';

/**
 * Check active alerts against a price snapshot. Trigger and notify via WebSocket.
 */
export async function checkAlerts(snapshot, io) {
  const { symbol, price } = snapshot;

  const alerts = await prisma.alert.findMany({
    where: { symbol, active: true },
  });

  for (const alert of alerts) {
    const triggered =
      (alert.condition === 'above' && price >= alert.targetPrice) ||
      (alert.condition === 'below' && price <= alert.targetPrice);

    if (triggered) {
      await prisma.alert.update({
        where: { id: alert.id },
        data: { active: false, triggeredAt: new Date() },
      });

      io.to(`user:${alert.userId}`).emit('alert:triggered', {
        alertId: alert.id,
        symbol,
        condition: alert.condition,
        targetPrice: alert.targetPrice,
        currentPrice: price,
        triggeredAt: new Date().toISOString(),
      });
    }
  }
}
