import { describe, it, expect, vi, beforeEach } from 'vitest';
import { UsersPrisma } from './users.prisma';

const mockUser = {
  id: 'user-1',
  email: 'joao@email.com',
  name: 'João Silva',
  phone: '(11) 98888-1111',
  role: 'PASSENGER' as const,
  createdAt: new Date(),
  updatedAt: new Date(),
  deletedAt: null,
};

function makeMockPrisma(overrides: Record<string, any> = {}) {
  const user = {
    count: vi.fn(),
    findMany: vi.fn(),
    findUnique: vi.fn(),
    findFirst: vi.fn(),
    create: vi.fn(),
    ...overrides.user,
  };
  return {
    client: {
      user,
      $connect: vi.fn(),
      $disconnect: vi.fn(),
      $transaction: vi.fn(),
    },
  } as any;
}

describe('UsersPrisma', () => {
  let prisma: any;
  let repo: UsersPrisma;

  beforeEach(() => {
    prisma = makeMockPrisma();
    repo = new UsersPrisma(prisma);
  });

  describe('findAll', () => {
    it('deve retornar lista paginada com deletedAt null', async () => {
      prisma.client.user.count.mockResolvedValue(2);
      prisma.client.user.findMany.mockResolvedValue([mockUser, { ...mockUser, id: 'user-2' }]);

      const result = await repo.findAll({ page: 1, pageSize: 10 });

      expect(result.isOk).toBe(true);
      if (result.isOk) {
        expect(result.instance.data).toHaveLength(2);
        expect(result.instance.meta.total).toBe(2);
        expect(result.instance.meta.totalPages).toBe(1);
      }
      expect(prisma.client.user.count).toHaveBeenCalledWith({
        where: { deletedAt: null },
      });
      expect(prisma.client.user.findMany).toHaveBeenCalledWith({
        where: { deletedAt: null },
        select: {
          id: true,
          email: true,
          name: true,
          phone: true,
          role: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy: { createdAt: 'desc' },
        skip: 0,
        take: 10,
      });
    });
  });

  describe('findById', () => {
    it('deve retornar usuário quando encontrado', async () => {
      prisma.client.user.findUnique.mockResolvedValue(mockUser);

      const result = await repo.findById('user-1');

      expect(result.isOk).toBe(true);
      expect(prisma.client.user.findUnique).toHaveBeenCalledWith({
        where: { id: 'user-1', deletedAt: null },
        select: {
          id: true, email: true, name: true, phone: true,
          role: true, createdAt: true, updatedAt: true, deletedAt: true,
        },
      });
    });
  });

  describe('findByEmail', () => {
    it('deve retornar usuário quando encontrado', async () => {
      prisma.client.user.findFirst.mockResolvedValue(mockUser);

      const result = await repo.findByEmail('joao@email.com');

      expect(result.isOk).toBe(true);
      expect(prisma.client.user.findFirst).toHaveBeenCalledWith({
        where: { email: 'joao@email.com', deletedAt: null },
        select: {
          id: true, email: true, name: true, phone: true,
          role: true, createdAt: true, updatedAt: true, deletedAt: true,
        },
      });
    });
  });

  describe('create', () => {
    it('deve criar usuário com email normalizado', async () => {
      prisma.client.user.create.mockResolvedValue(mockUser);

      const result = await repo.create({
        email: 'NOVO@EMAIL.COM',
        password: 'senha123',
        name: 'Novo Usuário',
      });

      expect(result.isOk).toBe(true);
      expect(prisma.client.user.create).toHaveBeenCalledWith({
        data: {
          email: 'novo@email.com',
          password: 'senha123',
          name: 'Novo Usuário',
          phone: null,
          role: 'PASSENGER',
        },
        select: {
          id: true, email: true, name: true, phone: true,
          role: true, createdAt: true, updatedAt: true,
        },
      });
    });
  });
});
