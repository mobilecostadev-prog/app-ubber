import { Router } from 'express';
import authRoutes from './auth.controller';
import { AuthPrisma } from './auth.prisma';
import { PrismaService } from '../../infra/db/prisma.service';

export class AuthModule {
  readonly prisma: AuthPrisma;
  readonly router: Router;

  constructor() {
    const prismaService = new PrismaService();
    this.prisma = new AuthPrisma(prismaService);
    this.router = authRoutes;
  }
}

export default AuthModule;
