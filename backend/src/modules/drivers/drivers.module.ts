import { Router } from 'express';
import driversRoutes from './drivers.controller';
import { DriversPrisma } from './drivers.prisma';
import { PrismaService } from '../../infra/db/prisma.service';

export class DriversModule {
  readonly prisma: DriversPrisma;
  readonly router: Router;

  constructor() {
    const prismaService = new PrismaService();
    this.prisma = new DriversPrisma(prismaService);
    this.router = driversRoutes;
  }
}

export default DriversModule;
