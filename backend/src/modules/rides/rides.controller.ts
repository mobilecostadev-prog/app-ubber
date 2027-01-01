import { Router } from 'express';
import {
  authenticateToken,
  AuthenticatedRequest,
} from '../../shared/middleware/auth.middleware';
import { RidesPrisma } from './rides.prisma';
import { PrismaService } from '../../infra/db/prisma.service';
import { ErrorCodes } from '../../shared/errors';

const router = Router();
const prismaService = new PrismaService();
const ridesPrisma = new RidesPrisma(prismaService);

/**
 * GET /rides — lista corridas com paginação
 */
router.get('/', authenticateToken, async (req, res) => {
  const page = Number(req.query.page) || 1;
  const pageSize = Number(req.query.pageSize) || 10;
  const status = req.query.status as string | undefined;

  const result = await ridesPrisma.findAll({ page, pageSize, status });

  if (result.isFailure) {
    res.status(400).json({
      statusCode: 400,
      classification: 'client',
      error: result.errors[0] ?? 'RIDE_LIST_ERROR',
      message: result.errors.join(', '),
      errors: result.errors,
      timestamp: new Date().toISOString(),
      path: req.url,
    });
    return;
  }

  res.json(result.instance);
});

/**
 * POST /rides — cria uma corrida
 */
router.post('/', authenticateToken, async (req: AuthenticatedRequest, res) => {
  const {
    origin,
    destination,
    originLat,
    originLng,
    destLat,
    destLng,
    passengerId,
  } = req.body as {
    origin?: string;
    destination?: string;
    originLat?: number;
    originLng?: number;
    destLat?: number;
    destLng?: number;
    passengerId?: string;
  };

  if (!origin || !destination || !passengerId) {
    res.status(400).json({
      statusCode: 400,
      classification: 'client',
      error: 'INVALID_INPUT',
      message: 'origin, destination e passengerId são obrigatórios',
      errors: ['INVALID_INPUT'],
      timestamp: new Date().toISOString(),
      path: req.url,
    });
    return;
  }

  const result = await ridesPrisma.create({
    origin,
    destination,
    originLat: Number(originLat) || 0,
    originLng: Number(originLng) || 0,
    destLat: Number(destLat) || 0,
    destLng: Number(destLng) || 0,
    passengerId,
  });

  if (result.isFailure) {
    res.status(400).json({
      statusCode: 400,
      classification: 'client',
      error: result.errors[0] ?? 'RIDE_CREATE_ERROR',
      message: result.errors.join(', '),
      errors: result.errors,
      timestamp: new Date().toISOString(),
      path: req.url,
    });
    return;
  }

  res.status(201).json(result.instance);
});

/**
 * PATCH /rides/:id — atualiza status/driverId/price
 */
router.patch('/:id', authenticateToken, async (req, res) => {
  const { status, driverId, price } = req.body as {
    status?: string;
    driverId?: string;
    price?: number;
  };

  const result = await ridesPrisma.update(req.params.id, {
    status: status as any,
    driverId,
    price,
  });

  if (result.isFailure) {
    res.status(400).json({
      statusCode: 400,
      classification: 'client',
      error: result.errors[0] ?? 'RIDE_UPDATE_ERROR',
      message: result.errors.join(', '),
      errors: result.errors,
      timestamp: new Date().toISOString(),
      path: req.url,
    });
    return;
  }

  res.json(result.instance);
});

export default router;
