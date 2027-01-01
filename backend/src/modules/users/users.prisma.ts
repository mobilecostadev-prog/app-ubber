import { PrismaClient } from '@prisma/client';
import { Result } from '../../shared/result';
import { ErrorCodes } from '../../shared/errors';
import { PrismaService } from '../../infra/db/prisma.service';
import { UserDTO, UsersQuery, PaginatedUsersDTO } from './dto/user.dto';

interface PrismaUserRecord {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  role: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date | null;
}

function toPrismaUserRecord(u: {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  role: string;
  createdAt: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
}): PrismaUserRecord {
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    phone: u.phone,
    role: u.role,
    createdAt: u.createdAt,
    updatedAt: u.updatedAt ?? new Date(),
    deletedAt: u.deletedAt ?? null,
  };
}

export class UsersPrisma {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: UsersQuery = {}): Promise<Result<PaginatedUsersDTO>> {
    const page = Math.max(1, Math.floor(query.page ?? 1));
    const pageSize = Math.max(1, Math.min(100, Math.floor(query.pageSize ?? 10)));

    try {
      const total = await this.prisma.client.user.count({
        where: { deletedAt: null },
      });
      const totalPages = Math.max(1, Math.ceil(total / pageSize));
      const safePage = Math.min(page, totalPages);

      const users = await this.prisma.client.user.findMany({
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
        skip: (safePage - 1) * pageSize,
        take: pageSize,
      });

      return Result.ok<PaginatedUsersDTO>({
        data: users.map((u) => this.toDto(u)),
        meta: {
          page: safePage,
          pageSize,
          total,
          totalPages,
        },
      });
    } catch {
      return Result.fail(ErrorCodes.USER_NOT_FOUND);
    }
  }

  async findById(id: string): Promise<Result<UserDTO>> {
    try {
      const user = await this.prisma.client.user.findUnique({
        where: { id, deletedAt: null },
        select: {
          id: true,
          email: true,
          name: true,
          phone: true,
          role: true,
          createdAt: true,
          updatedAt: true,
          deletedAt: true,
        },
      });

      if (!user) {
        return Result.fail(ErrorCodes.USER_NOT_FOUND);
      }

      return Result.ok(this.toDto(toPrismaUserRecord(user)));
    } catch {
      return Result.fail(ErrorCodes.USER_NOT_FOUND);
    }
  }

  async findByEmail(email: string): Promise<Result<UserDTO>> {
    try {
      const user = await this.prisma.client.user.findFirst({
        where: { email, deletedAt: null },
        select: {
          id: true,
          email: true,
          name: true,
          phone: true,
          role: true,
          createdAt: true,
          updatedAt: true,
          deletedAt: true,
        },
      });

      if (!user) {
        return Result.fail(ErrorCodes.USER_NOT_FOUND);
      }

      return Result.ok(this.toDto(toPrismaUserRecord(user as any)));
    } catch {
      return Result.fail(ErrorCodes.USER_NOT_FOUND);
    }
  }

  async create(data: {
    email: string;
    password: string;
    name: string;
    phone?: string;
    role?: string;
  }): Promise<Result<UserDTO>> {
    try {
      const user = await this.prisma.client.user.create({
        data: {
          email: data.email.trim().toLowerCase(),
          password: data.password,
          name: data.name,
          phone: data.phone ?? null,
          role: (data.role as 'PASSENGER' | 'DRIVER' | 'ADMIN') || 'PASSENGER',
        },
        select: {
          id: true,
          email: true,
          name: true,
          phone: true,
          role: true,
          createdAt: true,
          updatedAt: true,
        },
      });

      return Result.ok(this.toDto(user));
    } catch {
      return Result.fail(ErrorCodes.USER_CREATE_ERROR);
    }
  }

  private toDto(user: PrismaUserRecord): UserDTO {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      phone: user.phone ?? undefined,
      role: user.role as 'PASSENGER' | 'DRIVER' | 'ADMIN',
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
