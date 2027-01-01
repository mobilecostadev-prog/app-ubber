import { Router } from 'express';
import {
  authenticateToken,
  requireAdmin,
  AuthenticatedRequest,
} from '../../shared/middleware/auth.middleware';
import { DriversPrisma } from './drivers.prisma';
import { PrismaService } from '../../infra/db/prisma.service';
import { ErrorCodes } from '../../shared/errors';

const router = Router();
const prismaService = new PrismaService();
const driversPrisma = new DriversPrisma(prismaService);

/**
 * GET /drivers — lista motoristas com perfil e veículo
 */
router.get('/', authenticateToken, requireAdmin, async (_req, res) => {
  const result = await driversPrisma.findAll();

  if (result.isFailure) {
    res.status(400).json({
      statusCode: 400,
      classification: 'client',
      error: result.errors[0] ?? 'DRIVER_LIST_ERROR',
      message: result.errors.join(', '),
      errors: result.errors,
      timestamp: new Date().toISOString(),
      path: _req.url,
    });
    return;
  }

  res.json(result.instance);
});

/**
 * PATCH /drivers/:id/toggle-online — alterna disponibilidade do motorista
 */
router.patch('/:id/toggle-online', authenticateToken, requireAdmin, async (req, res) => {
  const { isOnline } = req.body as { isOnline?: boolean };

  if (isOnline === undefined) {
    res.status(400).json({
      statusCode: 400,
      classification: 'client',
      error: 'INVALID_INPUT',
      message: 'isOnline é obrigatório',
      errors: ['INVALID_INPUT'],
      timestamp: new Date().toISOString(),
      path: req.url,
    });
    return;
  }

  const result = await driversPrisma.toggleOnline(req.params.id, isOnline);

  if (result.isFailure) {
    res.status(400).json({
      statusCode: 400,
      classification: 'client',
      error: result.errors[0] ?? 'DRIVER_UPDATE_ERROR',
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
