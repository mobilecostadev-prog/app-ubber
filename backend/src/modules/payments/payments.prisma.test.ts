import { describe, it, expect, vi, beforeEach } from 'vitest';
import { PaymentsPrisma } from './payments.prisma';

const mockPayment = {
  id: 'payment-1',
  rideId: 'ride-1',
  userId: 'user-1',
  amount: 35.50,
  status: 'COMPLETED' as const,
  method: 'credit_card',
  createdAt: new Date(),
  deletedAt: null,
  ride: { id: 'ride-1', status: 'COMPLETED', price: 35.50 },
};

function makeMockPrisma(overrides: Record<string, any> = {}) {
  const payment = {
    findMany: vi.fn(),
    create: vi.fn(),
    ...overrides.payment,
  };
  return {
    client: {
      payment,
      $connect: vi.fn(),
      $disconnect: vi.fn(),
      $transaction: vi.fn(),
    },
  } as any;
}

describe('PaymentsPrisma', () => {
  let prisma: any;
  let repo: PaymentsPrisma;

  beforeEach(() => {
    prisma = makeMockPrisma();
    repo = new PaymentsPrisma(prisma);
  });

  describe('findAll', () => {
    it('deve retornar pagamentos com deletedAt null', async () => {
      prisma.client.payment.findMany.mockResolvedValue([mockPayment]);

      const result = await repo.findAll();

      expect(result.isOk).toBe(true);
      expect(prisma.client.payment.findMany).toHaveBeenCalledWith({
        where: { deletedAt: null },
        include: {
          ride: { select: { id: true, status: true, price: true } },
        },
        orderBy: { createdAt: 'desc' },
      });
    });
  });

  describe('create', () => {
    it('deve falhar quando dados inválidos', async () => {
      const result = await repo.create({
        rideId: '',
        amount: 0,
        method: '',
        userId: '',
      });

      expect(result.isFailure).toBe(true);
    });

    it('deve criar pagamento com dados válidos', async () => {
      prisma.client.payment.create.mockResolvedValue(mockPayment);

      const result = await repo.create({
        rideId: 'ride-1',
        amount: 35.50,
        method: 'pix',
        userId: 'user-1',
      });

      expect(result.isOk).toBe(true);
      expect(prisma.client.payment.create).toHaveBeenCalledWith({
        data: {
          rideId: 'ride-1',
          userId: 'user-1',
          amount: 35.50,
          method: 'pix',
        },
        include: { ride: true },
      });
    });
  });
});
