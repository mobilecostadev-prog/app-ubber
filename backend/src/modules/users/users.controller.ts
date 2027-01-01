import { Router } from 'express';
import {
  authenticateToken,
  requireAdmin,
  AuthenticatedRequest,
} from '../../shared/middleware/auth.middleware';
import { UsersPrisma } from './users.prisma';
import { PrismaService } from '../../infra/db/prisma.service';
import { ErrorCodes } from '../../shared/errors';

const router = Router();
const prismaService = new PrismaService();
const usersPrisma = new UsersPrisma(prismaService);

/**
 * GET /users — lista usuários com paginação (admin)
 */
router.get('/', authenticateToken, requireAdmin, async (req, res) => {
  const page = Number(req.query.page) || 1;
  const pageSize = Number(req.query.pageSize) || 10;

  const result = await usersPrisma.findAll({ page, pageSize });

  if (result.isFailure) {
    res.status(400).json({
      statusCode: 400,
      classification: 'client',
      error: result.errors[0] ?? 'USER_LIST_ERROR',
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
 * GET /users/:id — busca usuário por id (admin)
 */
router.get('/:id', authenticateToken, requireAdmin, async (req, res) => {
  const result = await usersPrisma.findById(req.params.id);

  if (result.isFailure) {
    res.status(404).json({
      statusCode: 404,
      classification: 'client',
      error: ErrorCodes.USER_NOT_FOUND,
      message: 'Usuário não encontrado',
      errors: [ErrorCodes.USER_NOT_FOUND],
      timestamp: new Date().toISOString(),
      path: req.url,
    });
    return;
  }

  res.json(result.instance);
});

/**
 * POST /users — cria usuário (admin)
 */
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  const { email, password, name, phone, role } = req.body as {
    email?: string;
    password?: string;
    name?: string;
    phone?: string;
    role?: string;
  };

  if (!email || !password || !name) {
    res.status(400).json({
      statusCode: 400,
      classification: 'client',
      error: 'INVALID_INPUT',
      message: 'email, password e name são obrigatórios',
      errors: ['INVALID_INPUT'],
      timestamp: new Date().toISOString(),
      path: req.url,
    });
    return;
  }

  const result = await usersPrisma.create({ email, password, name, phone, role });

  if (result.isFailure) {
    const statusCode = result.errors.includes(ErrorCodes.AUTH_EMAIL_ALREADY_EXISTS)
      ? 409
      : 400;
    res.status(statusCode).json({
      statusCode,
      classification: 'client',
      error: result.errors[0] ?? 'USER_CREATE_ERROR',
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
