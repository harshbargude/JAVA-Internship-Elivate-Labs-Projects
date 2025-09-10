export interface LoginRequest {
  username: string;
  password: string;
  role?: string; // Optional role for login
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  roles: string[]; // Sent as an array of strings
  companyName?: string; // Optional company name
}