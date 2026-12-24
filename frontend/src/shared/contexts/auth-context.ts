// frontend/src/shared/contexts/auth-context.ts
import { createContext } from "react";

import type {
  LoginCredentials,
  RegistrationData,
  User,
} from "../types/auth";

export interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (credentials: LoginCredentials) => Promise<User>;
  register: (data: RegistrationData) => Promise<string>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined,
);
