export interface UserDTO {
  id: string;
  email: string;
  name: string;
  phone?: string | null;
  role: 'PASSENGER' | 'DRIVER' | 'ADMIN';
  createdAt?: string;
  updatedAt?: string;
}

export interface DriverProfileDTO {
  id: string;
  userId: string;
  license: string;
  isOnline: boolean;
  rating: number;
  vehicleId?: string | null;
  vehicle?: {
    id: string;
    plate: string;
    model: string;
    color: string;
    year: number;
  } | null;
  user: {
    id: string;
    name: string;
    phone?: string | null;
  };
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
  ride?: {
    id: string;
    status: string;
    price?: number | null;
  };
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
