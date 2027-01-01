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
  createdAt?: Date | string;
}

export interface PaymentCreateInput {
  rideId: string;
  amount: number;
  method: string;
  userId: string;
}

export interface PaginatedPaymentsDTO {
  data: PaymentDTO[];
  meta: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}
