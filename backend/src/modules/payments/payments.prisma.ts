import { PrismaClient } from '@prisma/client';
import { Result } from '../../shared/result';
import { ErrorCodes } from '../../shared/errors';
import { PrismaService } from '../../infra/db/prisma.service';
import { PaymentDTO, PaymentCreateInput, PaginatedPaymentsDTO } from './dto/payment.dto';

interface PrismaPaymentRecord {
  id: string;
  rideId: string;
  userId: string;
  amount: number;
  status: string;
  method: string;
  createdAt: Date;
  deletedAt: Date | null;
}

export class PaymentsPrisma {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<Result<PaymentDTO[]>> {
    try {
      const payments = await this.prisma.client.payment.findMany({
        where: { deletedAt: null },
        include: {
          ride: { select: { id: true, status: true, price: true } },
        },
        orderBy: { createdAt: 'desc' },
      });

      return Result.ok(payments.map((p) => this.toDto(p)));
    } catch {
      return Result.fail(ErrorCodes.PAYMENT_NOT_FOUND);
    }
  }

  async create(data: PaymentCreateInput): Promise<Result<PaymentDTO>> {
    if (!data.rideId || !data.amount || !data.method || !data.userId) {
      return Result.fail('INVALID_INPUT');
    }

    try {
      const payment = await this.prisma.client.payment.create({
        data: {
          rideId: data.rideId,
          userId: data.userId,
          amount: Number(data.amount),
          method: data.method,
        },
        include: { ride: true },
      });

      return Result.ok(this.toDto(payment));
    } catch {
      return Result.fail(ErrorCodes.PAYMENT_CREATE_ERROR);
    }
  }

  private toDto(payment: PrismaPaymentRecord & { ride: { id: string; status: string; price: number | null } }): PaymentDTO {
    return {
      id: payment.id,
      rideId: payment.rideId,
      userId: payment.userId,
      amount: payment.amount,
      status: payment.status as PaymentDTO['status'],
      method: payment.method,
      createdAt: payment.createdAt,
      ride: {
        id: payment.ride.id,
        status: payment.ride.status,
        price: payment.ride.price ?? undefined,
      },
    };
  }
}
