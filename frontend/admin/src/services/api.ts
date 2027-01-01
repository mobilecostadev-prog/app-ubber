import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

export const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role: 'PASSENGER' | 'DRIVER' | 'ADMIN';
  createdAt: string;
}

export interface DriverProfile {
  id: string;
  userId: string;
  user: User;
  license: string;
  isOnline: boolean;
  rating: number;
  vehicleId?: string;
}

export interface Ride {
  id: string;
  status: string;
  origin: string;
  destination: string;
  price?: number;
  passenger: User;
  driver?: User | null;
  createdAt: string;
}

export interface Payment {
  id: string;
  rideId: string;
  amount: number;
  status: string;
  method: string;
  createdAt: string;
  ride?: Ride;
}

export interface AuthCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export async function login(credentials: AuthCredentials): Promise<AuthResponse> {
  const { data } = await api.post<AuthResponse>('/auth/login', credentials);
  return data;
}

export async function listUsers(): Promise<User[]> {
  const { data } = await api.get<User[]>('/users');
  return data;
}

export async function listDrivers(): Promise<DriverProfile[]> {
  const { data } = await api.get<DriverProfile[]>('/drivers');
  return data;
}

export async function listRides(): Promise<Ride[]> {
  const { data } = await api.get<Ride[]>('/rides');
  return data;
}

export async function listPayments(): Promise<Payment[]> {
  const { data } = await api.get<Payment[]>('/payments');
  return data;
}

export async function toggleDriverOnline(driverId: string, isOnline: boolean): Promise<DriverProfile> {
  const { data } = await api.patch<DriverProfile>(`/drivers/${driverId}/toggle-online`, { isOnline });
  return data;
}

export async function updateRideStatus(rideId: string, status: string, driverId?: string, price?: number): Promise<Ride> {
  const { data } = await api.patch<Ride>(`/rides/${rideId}`, { status, driverId, price });
  return data;
}