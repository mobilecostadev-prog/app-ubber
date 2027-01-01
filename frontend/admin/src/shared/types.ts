export interface UserDTO {
  id: string;
  email: string;
  name: string;
  phone?: string | null;
  role: 'PASSENGER' | 'DRIVER' | 'ADMIN';
  createdAt?: string;
  updatedAt?: string;
  profile_image_url?: string | null;
  rating?: number | null;
}

export interface DriverDTO {
  id: number;
  first_name: string;
  last_name: string;
  profile_image_url: string;
  car_image_url: string;
  car_seats: number;
  rating: number;
  title?: string;
  price?: string;
  time?: number;
}

export interface MarkerData {
  latitude: number;
  longitude: number;
  id: number;
  title: string;
  profile_image_url: string;
  car_image_url: string;
  car_seats: number;
  rating: number;
  first_name: string;
  last_name: string;
  time?: number;
  price?: string;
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
  origin_address?: string;
  destination_address?: string;
  origin_latitude?: number;
  origin_longitude?: number;
  destination_latitude?: number;
  destination_longitude?: number;
  ride_time?: number;
  fare_price?: number;
  payment_status?: string;
  created_at?: string;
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

export interface LocationState {
  userLatitude: number | null;
  userLongitude: number | null;
  userAddress: string | null;
  destinationLatitude: number | null;
  destinationLongitude: number | null;
  destinationAddress: string | null;
}

export interface DriverStoreState {
  drivers: MarkerData[];
  selectedDriver: number | null;
  setSelectedDriver: (driverId: number) => void;
  setDrivers: (drivers: MarkerData[]) => void;
  clearSelectedDriver: () => void;
}
