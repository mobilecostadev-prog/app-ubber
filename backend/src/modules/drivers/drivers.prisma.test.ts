import { describe, it, expect, vi, beforeEach } from 'vitest';
import { DriversPrisma } from './drivers.prisma';

const mockDriver = {
  id: 'driver-1',
  userId: 'user-1',
  license: 'ABC-1234',
  isOnline: true,
  rating: 4.8,
  vehicleId: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  deletedAt: null,
  user: { id: 'user-1', name: 'Carlos', phone: '(11) 99999-0000' },
  vehicle: null,
};

function makeMockPrisma(overrides: Record<string, any> = {}) {
  const driverProfile = {
    findMany: vi.fn(),
    findUnique: vi.fn(),
    update: vi.fn(),
    ...overrides.driverProfile,
  };
  return {
    client: {
      driverProfile,
      $connect: vi.fn(),
      $disconnect: vi.fn(),
      $transaction: vi.fn(),
    },
  } as any;
}

describe('DriversPrisma', () => {
  let prisma: any;
  let repo: DriversPrisma;

  beforeEach(() => {
    prisma = makeMockPrisma();
    repo = new DriversPrisma(prisma);
  });

  describe('findAll', () => {
    it('deve retornar motoristas com deletedAt null', async () => {
      prisma.client.driverProfile.findMany.mockResolvedValue([mockDriver]);

      const result = await repo.findAll();

      expect(result.isOk).toBe(true);
      expect(prisma.client.driverProfile.findMany).toHaveBeenCalledWith({
        where: { deletedAt: null },
        include: {
          user: { select: { id: true, name: true, phone: true } },
          vehicle: true,
        },
        orderBy: { createdAt: 'desc' },
      });
    });
  });

  describe('findById', () => {
    it('deve retornar motorista quando encontrado', async () => {
      prisma.client.driverProfile.findUnique.mockResolvedValue(mockDriver);

      const result = await repo.findById('driver-1');

      expect(result.isOk).toBe(true);
      expect(prisma.client.driverProfile.findUnique).toHaveBeenCalledWith({
        where: { id: 'driver-1', deletedAt: null },
        include: {
          user: { select: { id: true, name: true, phone: true } },
          vehicle: true,
        },
      });
    });
  });

  describe('toggleOnline', () => {
    it('deve alterar isOnline com deletedAt null', async () => {
      prisma.client.driverProfile.update.mockResolvedValue({ ...mockDriver, isOnline: false });

      const result = await repo.toggleOnline('driver-1', false);

      expect(result.isOk).toBe(true);
      expect(prisma.client.driverProfile.update).toHaveBeenCalledWith({
        where: { id: 'driver-1', deletedAt: null },
        data: { isOnline: false },
        include: {
          user: { select: { id: true, name: true, phone: true } },
          vehicle: true,
        },
      });
    });
  });
});
