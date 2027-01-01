import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

router.get('/', async (_req, res) => {
  const drivers = await prisma.driverProfile.findMany({
    include: { user: { select: { id: true, name: true, phone: true } }, vehicle: true },
  });
  res.json(drivers);
});

router.patch('/:id/toggle-online', async (req, res) => {
  const { isOnline } = req.body;
  const driver = await prisma.driverProfile.update({
    where: { id: req.params.id },
    data: { isOnline: Boolean(isOnline) },
    include: { user: { select: { id: true, name: true } } },
  });
  res.json(driver);
});

export default router;