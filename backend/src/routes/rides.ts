import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

enum RideStatus {
  REQUESTED = 'REQUESTED',
  ACCEPTED = 'ACCEPTED',
  ARRIVED = 'ARRIVED',
  STARTED = 'STARTED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
}

const router = Router();
const prisma = new PrismaClient();

router.get('/', async (_req, res) => {
  const rides = await prisma.ride.findMany({
    include: {
      passenger: { select: { id: true, name: true, phone: true } },
      driver: { select: { id: true, name: true, phone: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json(rides);
});

router.post('/', async (req, res) => {
  const { origin, destination, originLat, originLng, destLat, destLng, passengerId } = req.body;
  if (!origin || !destination || !passengerId) {
    res.status(400).json({ error: 'origin, destination e passengerId são obrigatórios' });
    return;
  }
  const ride = await prisma.ride.create({
    data: {
      status: RideStatus.REQUESTED,
      origin,
      destination,
      originLat: Number(originLat),
      originLng: Number(originLng),
      destLat: Number(destLat),
      destLng: Number(destLng),
      passengerId,
    },
    include: {
      passenger: { select: { id: true, name: true } },
    },
  });
  res.status(201).json(ride);
});

router.patch('/:id', async (req, res) => {
  const { status, driverId, price } = req.body;
  const ride = await prisma.ride.update({
    where: { id: req.params.id },
    data: { ...(status ? { status } : {}), ...(driverId ? { driverId } : {}), ...(price ? { price: Number(price) } : {}) },
    include: {
      passenger: { select: { id: true, name: true } },
      driver: { select: { id: true, name: true } },
    },
  });
  res.json(ride);
});

export default router;