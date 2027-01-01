import { Router } from 'express';
import {
  authenticateToken,
  AuthenticatedRequest,
} from '../../shared/middleware/auth.middleware';
import { PaymentsPrisma } from './payments.prisma';
import { PrismaService } from '../../infra/db/prisma.service';
import { ErrorCodes } from '../../shared/errors';

const router = Router();
const prismaService = new PrismaService();
const paymentsPrisma = new PaymentsPrisma(prismaService);

/**
 * GET /payments — lista pagamentos
 */
router.get('/', authenticateToken, async (_req, res) => {
  const result = await paymentsPrisma.findAll();

  if (result.isFailure) {
    res.status(400).json({
      statusCode: 400,
      classification: 'client',
      error: result.errors[0] ?? 'PAYMENT_LIST_ERROR',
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
 * POST /payments — cria um pagamento
 */
router.post('/', authenticateToken, async (req: AuthenticatedRequest, res) => {
  const { rideId, amount, method, userId } = req.body as {
    rideId?: string;
    amount?: number;
    method?: string;
    userId?: string;
  };

  const result = await paymentsPrisma.create({
    rideId: rideId ?? '',
    amount: amount ?? 0,
    method: method ?? '',
    userId: userId ?? '',
  });

  if (result.isFailure) {
    const statusCode = result.errors.includes('INVALID_INPUT') ? 400 : 400;
    res.status(statusCode).json({
      statusCode,
      classification: 'client',
      error: result.errors[0] ?? 'PAYMENT_CREATE_ERROR',
      message: result.errors.join(', '),
      errors: result.errors,
      timestamp: new Date().toISOString(),
      path: req.url,
    });
    return;
  }

  res.status(201).json(result.instance);
});

export default router;
