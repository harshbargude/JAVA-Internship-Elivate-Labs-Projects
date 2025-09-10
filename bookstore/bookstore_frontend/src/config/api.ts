// API Configuration
// Uses VITE_API_BASE_URL from .env
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// API Endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: `${API_BASE_URL}/api/auth/login`,
    REGISTER: `${API_BASE_URL}/api/auth/register`,
  },
  BOOKS: {
    BASE: `${API_BASE_URL}/api/books`,
    BY_ID: (id: string | number) => `${API_BASE_URL}/api/books/${id}`,
    PAGINATED: (page: number, size: number) => `${API_BASE_URL}/api/books?page=${page}&size=${size}`,
  },
};