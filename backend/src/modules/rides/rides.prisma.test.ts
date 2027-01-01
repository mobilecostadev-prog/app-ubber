import { describe, it, expect, vi, beforeEach } from 'vitest';
import { RidesPrisma } from './rides.prisma';

const mockRide = {
  id: 'ride-1',
  status: 'REQUESTED' as const,
  origin: 'Av. Paulista, SP',
  destination: 'Ibirapuera, SP',
  originLat: -23.5615,
  originLng: -46.6543,
  destLat: -23.5891,
  destLng: -46.6572,
  distanceKm: 4.5,
  price: 35.50,
  passengerId: 'user-1',
  driverId: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  deletedAt: null,
  passenger: { id: 'user-1', name: 'João', phone: '(11) 99999-0000' },
  driver: null,
};

function makeMockPrisma(overrides: Record<string, any> = {}) {
  const ride = {
    count: vi.fn(),
    findMany: vi.fn(),
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    ...overrides.ride,
  };
  return {
    client: {
      ride,
      $connect: vi.fn(),
      $disconnect: vi.fn(),
      $transaction: vi.fn((cb: any) => cb({ client: {} })),
    },
  } as any;
}

describe('RidesPrisma', () => {
  let prisma: any;
  let repo: RidesPrisma;

  beforeEach(() => {
    prisma = makeMockPrisma();
    repo = new RidesPrisma(prisma);
  });

  describe('findAll', () => {
    it('deve retornar lista paginada com deletedAt null', async () => {
      prisma.client.$transaction.mockImplementation(async ([countCb, findCb]: any) => {
        const total = await countCb({ client: prisma.client });
        const rides = await findCb({ client: prisma.client });
        return [total, rides];
      });
      prisma.client.ride.count.mockResolvedValue(1);
      prisma.client.ride.findMany.mockResolvedValue([mockRide]);

      const result = await repo.findAll({ page: 1, pageSize: 10 });

      expect(result.isOk).toBe(true);
      expect(prisma.client.ride.count).toHaveBeenCalledWith({
        where: { deletedAt: null },
      });
    });
  });

  describe('findById', () => {
    it('deve retornar corrida quando encontrada', async () => {
      prisma.client.ride.findUnique.mockResolvedValue(mockRide);

      const result = await repo.findById('ride-1');

      expect(result.isOk).toBe(true);
      expect(prisma.client.ride.findUnique).toHaveBeenCalledWith({
        where: { id: 'ride-1', deletedAt: null },
        include: {
          passenger: { select: { id: true, name: true, phone: true } },
          driver: { select: { id: true, name: true, phone: true } },
        },
      });
    });
  });

  describe('create', () => {
    it('deve criar corrida com status REQUESTED', async () => {
      prisma.client.ride.create.mockResolvedValue(mockRide);

      const result = await repo.create({
        origin: 'Av. Paulista, SP',
        destination: 'Ibirapuera, SP',
        originLat: -23.5615,
        originLng: -46.6543,
        destLat: -23.5891,
        destLng: -46.6572,
        passengerId: 'user-1',
      });

      expect(result.isOk).toBe(true);
      expect(prisma.client.ride.create).toHaveBeenCalledWith({
        data: {
          status: 'REQUESTED',
          origin: 'Av. Paulista, SP',
          destination: 'Ibirapuera, SP',
          originLat: -23.5615,
          originLng: -46.6543,
          destLat: -23.5891,
          destLng: -46.6572,
          passengerId: 'user-1',
        },
        include: {
          passenger: { select: { id: true, name: true, phone: true } },
          driver: { select: { id: true, name: true, phone: true } },
        },
      });
    });
  });

  describe('update', () => {
    it('deve atualizar status e driver da corrida', async () => {
      prisma.client.ride.update.mockResolvedValue({ ...mockRide, status: 'COMPLETED' });

      const result = await repo.update('ride-1', {
        status: 'COMPLETED',
        driverId: 'driver-1',
        price: 35.50,
      });

      expect(result.isOk).toBe(true);
      expect(prisma.client.ride.update).toHaveBeenCalledWith({
        where: { id: 'ride-1' },
        data: {
          status: 'COMPLETED',
          driverId: 'driver-1',
          price: 35.50,
        },
        include: {
          passenger: { select: { id: true, name: true, phone: true } },
          driver: { select: { id: true, name: true, phone: true } },
        },
      });
    });
  });
});
