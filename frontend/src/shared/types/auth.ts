// frontend/src/types/auth.ts

export type UserRole = "ADMIN" | "EMPLOYEE";
export type AccountStatus = "PENDING" | "APPROVED" | "REJECTED";

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  accountStatus: AccountStatus;
  isPermanentAdmin: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  status: string;
  message: string;
  data: {
    token: string;
    user: User;
  };
}

export interface RegistrationData {
  name: string;
  email: string;
  phone: string;
  department: string;
  password: string;
  confirmPassword: string;
}

export interface RegistrationResponse {
  status: string;
  message: string;
  data: {
    user: User;
  };
}