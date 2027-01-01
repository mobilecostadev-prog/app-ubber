import { PrismaClient } from '@prisma/client';
import { Result } from '../../shared/result';
import { ErrorCodes } from '../../shared/errors';
import { PrismaService } from '../../infra/db/prisma.service';
import {
  RideDTO,
  RideCreateInput,
  RideUpdateInput,
  RidesQuery,
  PaginatedRidesDTO,
} from './dto/ride.dto';

interface PrismaRideRecord {
  id: string;
  status: string;
  origin: string;
  destination: string;
  originLat: number;
  originLng: number;
  destLat: number;
  destLng: number;
  distanceKm: number | null;
  price: number | null;
  passengerId: string;
  driverId: string | null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: Date | null;
}

export class RidesPrisma {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: RidesQuery = {}): Promise<Result<PaginatedRidesDTO>> {
    const page = Math.max(1, Math.floor(query.page ?? 1));
    const pageSize = Math.max(1, Math.min(100, Math.floor(query.pageSize ?? 10)));

    try {
      const where: Record<string, unknown> = { deletedAt: null };
      if (query.status) {
        where.status = query.status;
      }

      const [total, rides] = await Promise.all([
        this.prisma.client.ride.count({ where }),
        this.prisma.client.ride.findMany({
          where,
          include: {
            passenger: { select: { id: true, name: true, phone: true } },
            driver: { select: { id: true, name: true, phone: true } },
          },
          orderBy: { createdAt: 'desc' },
          skip: (page - 1) * pageSize,
          take: pageSize,
        }),
      ]);

      const totalPages = Math.max(1, Math.ceil(total / pageSize));

      return Result.ok<PaginatedRidesDTO>({
        data: rides.map((r) => this.toDto(r)),
        meta: {
          page,
          pageSize,
          total,
          totalPages,
        },
      });
    } catch {
      return Result.fail(ErrorCodes.RIDE_NOT_FOUND);
    }
  }

  async findById(id: string): Promise<Result<RideDTO>> {
    try {
      const ride = await this.prisma.client.ride.findUnique({
        where: { id, deletedAt: null },
        include: {
          passenger: { select: { id: true, name: true, phone: true } },
          driver: { select: { id: true, name: true, phone: true } },
        },
      });

      if (!ride) {
        return Result.fail(ErrorCodes.RIDE_NOT_FOUND);
      }

      return Result.ok(this.toDto(ride));
    } catch {
      return Result.fail(ErrorCodes.RIDE_NOT_FOUND);
    }
  }

  async create(data: RideCreateInput): Promise<Result<RideDTO>> {
    try {
      const ride = await this.prisma.client.ride.create({
        data: {
          status: 'REQUESTED',
          origin: data.origin,
          destination: data.destination,
          originLat: data.originLat,
          originLng: data.originLng,
          destLat: data.destLat,
          destLng: data.destLng,
          passengerId: data.passengerId,
        },
        include: {
          passenger: { select: { id: true, name: true, phone: true } },
          driver: { select: { id: true, name: true, phone: true } },
        },
      });

      return Result.ok(this.toDto(ride));
    } catch {
      return Result.fail(ErrorCodes.RIDE_CREATE_ERROR);
    }
  }

  async update(id: string, data: RideUpdateInput): Promise<Result<RideDTO>> {
    try {
      const ride = await this.prisma.client.ride.update({
        where: { id },
        data: {
          ...(data.status ? { status: data.status } : {}),
          ...(data.driverId ? { driverId: data.driverId } : {}),
          ...(data.price !== undefined ? { price: data.price } : {}),
        },
        include: {
          passenger: { select: { id: true, name: true, phone: true } },
          driver: { select: { id: true, name: true, phone: true } },
        },
      });

      return Result.ok(this.toDto(ride));
    } catch {
      return Result.fail(ErrorCodes.RIDE_UPDATE_ERROR);
    }
  }

  private toDto(ride: PrismaRideRecord & {
    passenger: { id: string; name: string; phone: string | null };
    driver: { id: string; name: string; phone: string | null } | null;
  }): RideDTO {
    return {
      id: ride.id,
      status: ride.status as RideDTO['status'],
      origin: ride.origin,
      destination: ride.destination,
      originLat: ride.originLat,
      originLng: ride.originLng,
      destLat: ride.destLat,
      destLng: ride.destLng,
      distanceKm: ride.distanceKm ?? undefined,
      price: ride.price ?? undefined,
      passengerId: ride.passengerId,
      driverId: ride.driverId ?? undefined,
      passenger: {
        id: ride.passenger.id,
        name: ride.passenger.name,
        phone: ride.passenger.phone ?? undefined,
      },
      driver: ride.driver
        ? {
            id: ride.driver.id,
            name: ride.driver.name,
            phone: ride.driver.phone ?? undefined,
          }
        : null,
      createdAt: ride.createdAt,
      updatedAt: ride.updatedAt,
    };
  }
}
