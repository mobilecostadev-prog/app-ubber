import { PrismaClient } from '@prisma/client';
import { Result } from '../../shared/result';
import { ErrorCodes } from '../../shared/errors';
import { PrismaService, PrismaTransactionContext } from '../../infra/db/prisma.service';
import { UserDTO, UserCreateInput } from './dto/user.dto';

const USER_NOT_FOUND_ERROR = ErrorCodes.USER_NOT_FOUND;
const EMAIL_ALREADY_EXISTS_ERROR = ErrorCodes.AUTH_EMAIL_ALREADY_EXISTS;

interface PrismaUserRecord {
  id: string;
  email: string;
  password: string;
  name: string;
  phone: string | null;
  role: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export class AuthPrisma {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<Result<UserDTO>> {
    try {
      const user = await this.prisma.client.user.findFirst({
        where: { id, deletedAt: null },
      });

      if (!user) {
        return Result.fail(USER_NOT_FOUND_ERROR);
      }

      return Result.ok(this.toDto(user));
    } catch {
      return Result.fail(ErrorCodes.USER_NOT_FOUND);
    }
  }

  async findByEmail(email: string): Promise<Result<UserDTO & { password: string }>> {
    try {
      const normalizedEmail = email.trim().toLowerCase();
      const user = await this.prisma.client.user.findFirst({
        where: { email: normalizedEmail, deletedAt: null },
      });

      if (!user) {
        return Result.fail(USER_NOT_FOUND_ERROR);
      }

      return Result.ok({
        id: user.id,
        email: user.email,
        name: user.name,
        phone: user.phone ?? undefined,
        role: user.role as 'PASSENGER' | 'DRIVER' | 'ADMIN',
        password: user.password,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      });
    } catch {
      return Result.fail(ErrorCodes.USER_NOT_FOUND);
    }
  }

  async userExists(input: { id?: string; email?: string }): Promise<Result<boolean>> {
    if (!input.id && !input.email) {
      return Result.fail('USER_EXISTS_INPUT_REQUIRED');
    }

    try {
      const filters: Array<{ id?: string; email?: string }> = [];
      if (input.id) filters.push({ id: input.id });
      if (input.email) filters.push({ email: input.email.trim().toLowerCase() });

      const count = await this.prisma.client.user.count({
        where: { OR: filters, deletedAt: null },
      });

      return Result.ok(count > 0);
    } catch {
      return Result.fail('AUTH_USER_EXISTS_QUERY_ERROR');
    }
  }

  async create(
    entity: UserCreateInput,
    tx?: PrismaTransactionContext,
  ): Promise<Result<UserDTO>> {
    const client = tx?.client ?? this.prisma.client;

    try {
      const exists = await this.userExists({ email: entity.email });
      if (exists.instance) {
        return Result.fail(EMAIL_ALREADY_EXISTS_ERROR);
      }

      const user = await client.user.create({
        data: {
          email: entity.email.trim().toLowerCase(),
          password: entity.password,
          name: entity.name,
          phone: entity.phone ?? null,
          role: entity.role ?? 'PASSENGER',
        },
      });

      return Result.ok(this.toDto(user));
    } catch {
      return Result.fail(ErrorCodes.USER_CREATE_ERROR);
    }
  }

  async update(id: string, data: { name?: string; email?: string; phone?: string; role?: string }): Promise<Result<UserDTO>> {
    try {
      const user = await this.prisma.client.user.updateMany({
        where: { id },
        data: {
          ...(data.name !== undefined ? { name: data.name } : {}),
          ...(data.email !== undefined ? { email: data.email.trim().toLowerCase() } : {}),
          ...(data.phone !== undefined ? { phone: data.phone } : {}),
          ...(data.role !== undefined ? { role: data.role as any } : {}),
          updatedAt: new Date(),
        },
      });

      if (user.count === 0) {
        return Result.fail(USER_NOT_FOUND_ERROR);
      }

      return this.findById(id);
    } catch {
      return Result.fail(ErrorCodes.USER_UPDATE_ERROR);
    }
  }

  async delete(id: string): Promise<Result<void>> {
    try {
      const deleted = await this.prisma.client.user.update({
        where: { id },
        data: { deletedAt: new Date() },
      });

      if (!deleted) {
        return Result.fail(USER_NOT_FOUND_ERROR);
      }

      return Result.ok();
    } catch {
      return Result.fail(ErrorCodes.USER_DELETE_ERROR);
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
