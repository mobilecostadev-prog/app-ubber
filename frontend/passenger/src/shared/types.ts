export interface UserDTO {
  id: string;
  email: string;
  name: string;
  phone?: string | null;
  role: 'PASSENGER' | 'DRIVER' | 'ADMIN';
  createdAt?: string;
  updatedAt?: string;
}

export interface RideDTO {
  id: string;
  status:
    | 'REQUESTED'
    | 'ACCEPTED'
    | 'ARRIVED'
    | 'STARTED'
    | 'COMPLETED'
    | 'CANCELLED';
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
  passenger: {
    id: string;
    name: string;
    phone?: string | null;
  };
  driver?: {
    id: string;
    name: string;
    phone?: string | null;
  } | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface PaymentDTO {
  id: string;
  rideId: string;
  userId: string;
  amount: number;
  status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED';
  method: string;
  createdAt?: string;
}

export interface PaginatedResultDTO<T> {
  data: T[];
  meta: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}
