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

export async function listRides(): Promise<Ride[]> {
  const { data } = await api.get<Ride[]>('/rides');
  return data;
}

export async function updateRideStatus(rideId: string, status: string, driverId?: string, price?: number): Promise<Ride> {
  const { data } = await api.patch<Ride>(`/rides/${rideId}`, { status, driverId, price });
  return data;
}