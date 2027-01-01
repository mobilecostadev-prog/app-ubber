export const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  '/api';

export function getLoginUrl() {
  return `${API_BASE_URL}/auth/login`;
}
