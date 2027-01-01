export interface RideDTO {
  id: string;
  status: 'REQUESTED' | 'ACCEPTED' | 'ARRIVED' | 'STARTED' | 'COMPLETED' | 'CANCELLED';
  origin: string;
  destination: string;
  originLat: number;
  originLng: number;
  destLat: number;
  destLng: number;
  distanceKm?: number | null;
  price?: number | null;
  passengerId: string;
  driverId?: string | null;
  passenger?: {
    id: string;
    name: string;
    phone?: string | null;
  };
  driver?: {
    id: string;
    name: string;
    phone?: string | null;
  } | null;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

export interface RideCreateInput {
  origin: string;
  destination: string;
  originLat: number;
  originLng: number;
  destLat: number;
  destLng: number;
  passengerId: string;
}

export interface RideUpdateInput {
  status?: 'REQUESTED' | 'ACCEPTED' | 'ARRIVED' | 'STARTED' | 'COMPLETED' | 'CANCELLED';
  driverId?: string;
  price?: number;
}

export interface RidesQuery {
  page?: number;
  pageSize?: number;
  status?: string;
}

export interface PaginatedRidesDTO {
  data: RideDTO[];
  meta: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}
