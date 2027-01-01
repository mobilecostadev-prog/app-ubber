import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AuthPrisma } from './auth.prisma';
import { Result } from '../../shared/result';

const mockUser = {
  id: 'user-1',
  email: 'admin@ubber.com',
  password: 'hashed-password',
  name: 'Administrador',
  phone: '(11) 99999-0000',
  role: 'ADMIN' as const,
  createdAt: new Date(),
  updatedAt: new Date(),
  deletedAt: null,
};

function makeMockPrisma(overrides: Record<string, any> = {}) {
  const user = {
    findFirst: vi.fn(),
    findUnique: vi.fn(),
    count: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    updateMany: vi.fn(),
    delete: vi.fn(),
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

describe('AuthPrisma', () => {
  let prisma: any;
  let repo: AuthPrisma;

  beforeEach(() => {
    prisma = makeMockPrisma();
    repo = new AuthPrisma(prisma);
  });

  describe('findById', () => {
    it('deve retornar usuário quando encontrado', async () => {
      prisma.client.user.findFirst.mockResolvedValue(mockUser);

      const result = await repo.findById('user-1');

      expect(result.isOk).toBe(true);
      if (result.isOk) {
        expect(result.instance.id).toBe('user-1');
        expect(result.instance.email).toBe('admin@ubber.com');
      }
      expect(prisma.client.user.findFirst).toHaveBeenCalledWith({
        where: { id: 'user-1', deletedAt: null },
      });
    });

    it('deve retornar fail quando usuário não encontrado', async () => {
      prisma.client.user.findFirst.mockResolvedValue(null);

      const result = await repo.findById('inexistente');

      expect(result.isFailure).toBe(true);
    });
  });

  describe('findByEmail', () => {
    it('deve retornar usuário com senha quando encontrado', async () => {
      prisma.client.user.findFirst.mockResolvedValue(mockUser);

      const result = await repo.findByEmail('admin@ubber.com');

      expect(result.isOk).toBe(true);
      if (result.isOk) {
        expect(result.instance.password).toBe('hashed-password');
      }
      expect(prisma.client.user.findFirst).toHaveBeenCalledWith({
        where: { email: 'admin@ubber.com', deletedAt: null },
      });
    });

    it('deve normalizar email para lowercase', async () => {
      prisma.client.user.findFirst.mockResolvedValue(mockUser);

      await repo.findByEmail('ADMIN@UBBER.COM');

      expect(prisma.client.user.findFirst).toHaveBeenCalledWith({
        where: { email: 'admin@ubber.com', deletedAt: null },
      });
    });
  });

  describe('userExists', () => {
    it('deve retornar true quando email existe', async () => {
      prisma.client.user.count.mockResolvedValue(1);

      const result = await repo.userExists({ email: 'admin@ubber.com' });

      expect(result.isOk).toBe(true);
      if (result.isOk) {
        expect(result.instance).toBe(true);
      }
    });

    it('deve retornar false quando não existe', async () => {
      prisma.client.user.count.mockResolvedValue(0);

      const result = await repo.userExists({ email: 'nao@existe.com' });

      expect(result.isOk).toBe(true);
      if (result.isOk) {
        expect(result.instance).toBe(false);
      }
    });

    it('deve falhar quando nem id nem email fornecidos', async () => {
      const result = await repo.userExists({});

      expect(result.isFailure).toBe(true);
    });
  });

  describe('create', () => {
    it('deve criar usuário com email normalizado', async () => {
      prisma.client.user.count.mockResolvedValue(0);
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
      });
    });

    it('deve falhar quando email já existe', async () => {
      prisma.client.user.count.mockResolvedValue(1);

      const result = await repo.create({
        email: 'admin@ubber.com',
        password: 'senha123',
        name: 'Dup',
      });

      expect(result.isFailure).toBe(true);
    });
  });

  describe('delete (soft delete)', () => {
    it('deve definir deletedAt em vez de remover fisicamente', async () => {
      prisma.client.user.update.mockResolvedValue(mockUser);

      const result = await repo.delete('user-1');

      expect(result.isOk).toBe(true);
      expect(prisma.client.user.update).toHaveBeenCalledWith({
        where: { id: 'user-1' },
        data: { deletedAt: expect.any(Date) },
      });
    });
  });
});
