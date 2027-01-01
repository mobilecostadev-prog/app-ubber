export interface UserDTO {
  id: string;
  email: string;
  name: string;
  phone?: string | null;
  role: 'PASSENGER' | 'DRIVER' | 'ADMIN';
  admin?: boolean;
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

export interface UserUpdateInput {
  name?: string;
  email?: string;
  phone?: string;
  role?: 'PASSENGER' | 'DRIVER' | 'ADMIN';
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface LoginOutput {
  token: string;
  user: UserDTO;
}
