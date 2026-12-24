
import {
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { api } from "../services/api";

import type {
  AuthResponse,
  LoginCredentials,
  RegistrationData,
  RegistrationResponse,
  User,
} from "../types/auth";

import { AuthContext } from "./auth-context";

const TOKEN_KEY = "carbooking_token";

interface AuthProviderProps {
  children: ReactNode;
}

interface CurrentUserResponse {
  data: {
    user: User;
  };
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(null);

  const [loading, setLoading] = useState(
    () => Boolean(sessionStorage.getItem(TOKEN_KEY)),
  );

  // Sign out the current user.
  const logout = useCallback(() => {
    sessionStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }, []);

  // Authenticate a user.
  const login = useCallback(
    async (credentials: LoginCredentials): Promise<User> => {
      const response = await api.post<AuthResponse>(
        "/auth/login",
        credentials,
      );

      const {
        token,
        user: authenticatedUser,
      } = response.data.data;

      sessionStorage.setItem(TOKEN_KEY, token);

      setUser(authenticatedUser);

      return authenticatedUser;
    },
    [],
  );

  // Register a new employee account.
  const register = useCallback(
    async (data: RegistrationData): Promise<string> => {
      const response = await api.post<RegistrationResponse>(
        "/auth/register",
        data,
      );

      return response.data.message;
    },
    [],
  );

  // Restore the authenticated session after a page refresh.
  useEffect(() => {
    const token = sessionStorage.getItem(TOKEN_KEY);

    if (!token) {
      return;
    }

    let active = true;

    api
      .get<CurrentUserResponse>("/auth/me")
      .then((response) => {
        if (active) {
          setUser(response.data.data.user);
        }
      })
      .catch(() => {
        if (active) {
          sessionStorage.removeItem(TOKEN_KEY);
          setUser(null);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
