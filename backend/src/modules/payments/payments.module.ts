import { Router } from 'express';
import paymentsRoutes from './payments.controller';
import { PaymentsPrisma } from './payments.prisma';
import { PrismaService } from '../../infra/db/prisma.service';

export class PaymentsModule {
  readonly prisma: PaymentsPrisma;
  readonly router: Router;

  constructor() {
    const prismaService = new PrismaService();
    this.prisma = new PaymentsPrisma(prismaService);
    this.router = paymentsRoutes;
  }
}

export default PaymentsModule;
