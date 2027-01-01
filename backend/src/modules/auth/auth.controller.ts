import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import jwt, { SignOptions, Secret } from 'jsonwebtoken';
import {
  authenticateToken,
  requireAdmin,
  AuthenticatedRequest,
  UserDTO,
} from '../../shared/middleware/auth.middleware';
import { apiErrorHandler } from '../../shared/http-error.handler';
import { AuthPrisma } from './auth.prisma';
import { PrismaService } from '../../infra/db/prisma.service';
import { ErrorCodes } from '../../shared/errors';
import { Result } from '../../shared/result';

const router = Router();
const prismaService = new PrismaService();
const authPrisma = new AuthPrisma(prismaService);

const JWT_SECRET = process.env.JWT_SECRET as string;
const JWT_EXPIRES_IN = (process.env.JWT_EXPIRES_IN || '7d') as string;

if (!JWT_SECRET) {
  // eslint-disable-next-line no-console
  console.warn('AVISO: JWT_SECRET não configurado. Login com email/senha estará indisponível.');
}

/**
 * POST /auth/login — autentica com email/senha e devolve JWT
 */
router.post('/login', async (req, res) => {
  const { email, password } = req.body as { email?: string; password?: string };

  if (!email || !password) {
    res.status(400).json({
      statusCode: 400,
      classification: 'client',
      error: 'INVALID_INPUT',
      message: 'email e password são obrigatórios',
      errors: ['INVALID_INPUT'],
      timestamp: new Date().toISOString(),
      path: req.url,
    });
    return;
  }

  const userResult = await authPrisma.findByEmail(email);
  if (userResult.isFailure) {
    res.status(401).json({
      statusCode: 401,
      classification: 'client',
      error: ErrorCodes.AUTH_INVALID_CREDENTIALS,
      message: 'Credenciais inválidas',
      errors: [ErrorCodes.AUTH_INVALID_CREDENTIALS],
      timestamp: new Date().toISOString(),
      path: req.url,
    });
    return;
  }

  const user = userResult.instance;
  // Comparação simples de senha (em produção usar bcrypt)
  if (user.password !== password) {
    res.status(401).json({
      statusCode: 401,
      classification: 'client',
      error: ErrorCodes.AUTH_INVALID_CREDENTIALS,
      message: 'Credenciais inválidas',
      errors: [ErrorCodes.AUTH_INVALID_CREDENTIALS],
      timestamp: new Date().toISOString(),
      path: req.url,
    });
    return;
  }

  if (!JWT_SECRET) {
    res.status(500).json({
      statusCode: 500,
      classification: 'server',
      error: 'INTERNAL_SERVER_ERROR',
      message: 'JWT_SECRET não configurado',
      errors: ['INTERNAL_SERVER_ERROR'],
      timestamp: new Date().toISOString(),
      path: req.url,
    });
    return;
  }

  const payload = {
    sub: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    admin: user.role === 'ADMIN',
  };

  const token = jwt.sign(payload, JWT_SECRET as Secret, {
    expiresIn: JWT_EXPIRES_IN as SignOptions['expiresIn'],
  });

  res.json({
    token,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      phone: user.phone,
      role: user.role,
    },
  });
});

/**
 * POST /auth/register — cadastra um novo usuário
 */
router.post('/register', async (req, res) => {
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

  const result = await authPrisma.create({
    email,
    password,
    name,
    phone,
    role: (role as 'PASSENGER' | 'DRIVER' | 'ADMIN') || 'PASSENGER',
  });

  if (result.isFailure) {
    const statusCode = result.errors.includes(ErrorCodes.AUTH_EMAIL_ALREADY_EXISTS) ? 409 : 400;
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

/**
 * GET /auth/me — perfil do usuário autenticado
 */
router.get('/me', authenticateToken, (req: AuthenticatedRequest, res) => {
  const user = getCurrentUser(req);
  if (!user) {
    res.status(401).json({
      statusCode: 401,
      classification: 'client',
      error: ErrorCodes.AUTH_USER_NOT_AVAILABLE,
      message: 'Usuário não autenticado',
      errors: [ErrorCodes.AUTH_USER_NOT_AVAILABLE],
      timestamp: new Date().toISOString(),
      path: req.url,
    });
    return;
  }
  res.json(user);
});

function getCurrentUser(req: AuthenticatedRequest): UserDTO | undefined {
  return req.user;
}

/**
 * GET /users — lista usuários (admin)
 */
router.get('/users', authenticateToken, requireAdmin, async (_req, res) => {
  const users = await prismaService.client.user.findMany({
    select: { id: true, email: true, name: true, phone: true, role: true, createdAt: true },
    orderBy: { createdAt: 'desc' },
  });
  res.json(users);
});

export default router;
