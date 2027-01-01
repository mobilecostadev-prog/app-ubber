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
}

export interface Ride {
  id: string;
  status: string;
  origin: string;
  destination: string;
  price?: number;
  passenger: User;
  driver?: User | null;
}

export async function listUsers(): Promise<User[]> {
  const { data } = await api.get<User[]>('/users');
  return data;
}

export async function createUser(user: Partial<User>): Promise<User> {
  const { data } = await api.post<User>('/users', user);
  return data;
}

export async function listRides(): Promise<Ride[]> {
  const { data } = await api.get<Ride[]>('/rides');
  return data;
}

export async function createRide(ride: {
  origin: string;
  destination: string;
  originLat: number;
  originLng: number;
  destLat: number;
  destLng: number;
  passengerId: string;
}): Promise<Ride> {
  const { data } = await api.post<Ride>('/rides', ride);
  return data;
}