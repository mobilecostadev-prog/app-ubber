import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

router.get('/', async (_req, res) => {
  const payments = await prisma.payment.findMany({
    include: {
      ride: { select: { id: true, status: true, price: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json(payments);
});

router.post('/', async (req, res) => {
  const { rideId, amount, method, userId } = req.body;
  if (!rideId || !amount || !method || !userId) {
    res.status(400).json({ error: 'rideId, amount, method e userId são obrigatórios' });
    return;
  }
  const payment = await prisma.payment.create({
    data: { rideId, userId, amount: Number(amount), method },
    include: { ride: true },
  });
  res.status(201).json(payment);
});

export default router;