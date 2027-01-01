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
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

export interface DriverToggleOnlineInput {
  isOnline: boolean;
}

export interface PaginatedDriversDTO {
  data: DriverProfileDTO[];
  meta: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}
