export interface User {
  id: number;
  username: string;
  email: string;
  role: 'Admin' | 'User' | string;
}

export interface LoginRequest {
  usernameOrEmail: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export interface LoginResponse {
  message: string;
  user: User;
}
