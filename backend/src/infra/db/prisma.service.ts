import { PrismaClient } from '@prisma/client';
import { Result } from '../../shared/result';

const prismaClientSingleton = () => {
  return new PrismaClient();
};

declare const globalThis: {
  prismaUbber?: ReturnType<typeof prismaClientSingleton>;
} & typeof global;

export const prisma = globalThis.prismaUbber ?? prismaClientSingleton();

if (process.env.NODE_ENV !== 'production') {
  globalThis.prismaUbber = prisma;
}

export interface PrismaTransactionContext {
  client: PrismaClient;
}

export class PrismaService {
  readonly client: PrismaClient;

  constructor() {
    this.client = prisma;
  }

  async connect(): Promise<void> {
    await this.client.$connect();
  }

  async disconnect(): Promise<void> {
    await this.client.$disconnect();
  }

  async runInTransaction<T>(
    operation: (context: PrismaTransactionContext) => Promise<T>,
  ): Promise<T> {
    return this.client.$transaction(async (tx) => {
      return operation({ client: tx as unknown as PrismaClient });
    });
  }

  async runInTransactionWithResult<T>(
    operation: (context: PrismaTransactionContext) => Promise<Result<T>>,
  ): Promise<Result<T | void>> {
    return Result.tryAsync(async () =>
      this.client.$transaction(async (tx) => {
        return operation({ client: tx as unknown as PrismaClient });
      }),
    );
  }
}
