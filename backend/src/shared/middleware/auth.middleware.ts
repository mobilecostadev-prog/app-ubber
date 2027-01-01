import { Request, Response, NextFunction } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { Result } from '../result';
import { ErrorCodes } from '../errors';

export interface AuthenticatedRequest extends Request {
  user?: UserDTO;
}

export interface UserDTO {
  id: string;
  email: string;
  name: string;
  role: string;
  admin?: boolean;
}

export interface TokenPayload extends JwtPayload {
  sub: string;
  name: string;
  email: string;
  role: string;
  admin?: boolean;
}

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  // eslint-disable-next-line no-console
  console.warn('AVISO: JWT_SECRET não configurado. Autenticação JWT estará indisponível.');
}

export function authenticateToken(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ')
    ? authHeader.slice(7)
    : undefined;

  if (!token) {
    res.status(401).json({
      statusCode: 401,
      classification: 'client',
      error: 'AUTH_TOKEN_INVALID',
      message: 'Token de acesso não fornecido',
      errors: ['AUTH_TOKEN_INVALID'],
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
      message: 'JWT_SECRET não configurado no servidor',
      errors: ['INTERNAL_SERVER_ERROR'],
      timestamp: new Date().toISOString(),
      path: req.url,
    });
    return;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as TokenPayload;
    req.user = {
      id: decoded.sub,
      email: decoded.email,
      name: decoded.name,
      role: decoded.role,
      admin: decoded.admin,
    };
    next();
  } catch {
    res.status(401).json({
      statusCode: 401,
      classification: 'client',
      error: 'AUTH_TOKEN_INVALID',
      message: 'Token de acesso inválido ou expirado',
      errors: ['AUTH_TOKEN_INVALID'],
      timestamp: new Date().toISOString(),
      path: req.url,
    });
  }
}

export function requireAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction,
): void {
  if (!req.user) {
    const err = new Error(ErrorCodes.AUTH_USER_NOT_AVAILABLE);
    (err as { statusCode?: number }).statusCode = 401;
    next(err);
    return;
  }
  next();
}

export function requireAdmin(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction,
): void {
  if (!req.user || !req.user.admin) {
    const err = new Error(ErrorCodes.AUTH_ADMIN_REQUIRED);
    (err as { statusCode?: number }).statusCode = 403;
    next(err);
    return;
  }
  next();
}

export function getCurrentUser(req: AuthenticatedRequest): UserDTO | undefined {
  return req.user;
}

export function optionalAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ')
    ? authHeader.slice(7)
    : undefined;

  if (!token || !JWT_SECRET) {
    next();
    return;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as TokenPayload;
    req.user = {
      id: decoded.sub,
      email: decoded.email,
      name: decoded.name,
      role: decoded.role,
      admin: decoded.admin,
    };
  } catch {
    // Token inválido em modo opcional: segue sem usuário
  }
  next();
}

export { Result };
