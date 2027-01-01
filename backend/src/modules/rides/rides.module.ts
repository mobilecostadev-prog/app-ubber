import { Router } from 'express';
import ridesRoutes from './rides.controller';
import { RidesPrisma } from './rides.prisma';
import { PrismaService } from '../../infra/db/prisma.service';

export class RidesModule {
  readonly prisma: RidesPrisma;
  readonly router: Router;

  constructor() {
    const prismaService = new PrismaService();
    this.prisma = new RidesPrisma(prismaService);
    this.router = ridesRoutes;
  }
}

export default RidesModule;
