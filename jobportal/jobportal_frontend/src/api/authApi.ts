import { LoginRequest, RegisterRequest } from "../types/auth";

// Replace with your actual API endpoint
const API_BASE_URL = 'http://localhost:8080';
const API_BASE = '/api/v1/auth';

export async function login(loginRequest: LoginRequest): Promise<any> {
  const response = await fetch(`${API_BASE_URL}${API_BASE}/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(loginRequest),
  });

  if (!response.ok) {
    // Try to get a meaningful error message from the backend
    const errorData = await response.json().catch(() => ({ message: 'Invalid credentials or server error.' }));
    throw new Error(errorData.message || 'Login failed.');
  }

  // Assuming the backend returns user info or a JWT token
  return response.json();
}

export async function register(registerRequest: RegisterRequest): Promise<any> {
  const response = await fetch(`${API_BASE_URL}${API_BASE}/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(registerRequest),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: 'Registration failed. Please try again.' }));
    throw new Error(errorData.message || 'Registration failed.');
  }

  return response.json();
}