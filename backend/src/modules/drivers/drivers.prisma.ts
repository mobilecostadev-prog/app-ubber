import { PrismaClient } from '@prisma/client';
import { Result } from '../../shared/result';
import { ErrorCodes } from '../../shared/errors';
import { PrismaService } from '../../infra/db/prisma.service';
import { DriverProfileDTO, PaginatedDriversDTO } from './dto/driver.dto';

interface PrismaDriverRecord {
  id: string;
  userId: string;
  license: string;
  isOnline: boolean;
  rating: number;
  vehicleId: string | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export class DriversPrisma {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(): Promise<Result<DriverProfileDTO[]>> {
    try {
      const drivers = await this.prisma.client.driverProfile.findMany({
        where: { deletedAt: null },
        include: {
          user: { select: { id: true, name: true, phone: true } },
          vehicle: true,
        },
        orderBy: { createdAt: 'desc' },
      });

      return Result.ok(drivers.map((d) => this.toDto(d)));
    } catch {
      return Result.fail(ErrorCodes.DRIVER_NOT_FOUND);
    }
  }

  async findById(id: string): Promise<Result<DriverProfileDTO>> {
    try {
      const driver = await this.prisma.client.driverProfile.findUnique({
        where: { id, deletedAt: null },
        include: {
          user: { select: { id: true, name: true, phone: true } },
          vehicle: true,
        },
      });

      if (!driver) {
        return Result.fail(ErrorCodes.DRIVER_NOT_FOUND);
      }

      return Result.ok(this.toDto(driver));
    } catch {
      return Result.fail(ErrorCodes.DRIVER_NOT_FOUND);
    }
  }

  async toggleOnline(id: string, isOnline: boolean): Promise<Result<DriverProfileDTO>> {
    try {
      const driver = await this.prisma.client.driverProfile.update({
        where: { id, deletedAt: null },
        data: { isOnline },
        include: {
          user: { select: { id: true, name: true, phone: true } },
          vehicle: true,
        },
      });

      return Result.ok(this.toDto(driver));
    } catch {
      return Result.fail(ErrorCodes.DRIVER_UPDATE_ERROR);
    }
  }

  private toDto(driver: PrismaDriverRecord & {
    user: { id: string; name: string; phone: string | null };
    vehicle: {
      id: string;
      plate: string;
      model: string;
      color: string;
      year: number;
    } | null;
  }): DriverProfileDTO {
    return {
      id: driver.id,
      userId: driver.userId,
      license: driver.license,
      isOnline: driver.isOnline,
      rating: driver.rating,
      vehicleId: driver.vehicleId ?? undefined,
      vehicle: driver.vehicle,
      user: {
        id: driver.user.id,
        name: driver.user.name,
        phone: driver.user.phone ?? undefined,
      },
      createdAt: driver.createdAt,
      updatedAt: driver.updatedAt,
    };
  }
}
