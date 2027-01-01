import { Router } from 'express';
import usersRoutes from './users.controller';
import { UsersPrisma } from './users.prisma';
import { PrismaService } from '../../infra/db/prisma.service';

export class UsersModule {
  readonly prisma: UsersPrisma;
  readonly router: Router;

  constructor() {
    const prismaService = new PrismaService();
    this.prisma = new UsersPrisma(prismaService);
    this.router = usersRoutes;
  }
}

export default UsersModule;
