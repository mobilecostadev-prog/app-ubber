export interface UserDTO {
  id: string;
  email: string;
  name: string;
  phone?: string | null;
  role: 'PASSENGER' | 'DRIVER' | 'ADMIN';
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

export interface UserCreateInput {
  email: string;
  password: string;
  name: string;
  phone?: string;
  role?: 'PASSENGER' | 'DRIVER' | 'ADMIN';
}

export interface UsersQuery {
  page?: number;
  pageSize?: number;
}

export interface PaginatedUsersDTO {
  data: UserDTO[];
  meta: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}
