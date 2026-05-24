"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  ReactNode,
} from "react";

export type UserRole = "admin" | "user" | "guest";

export interface SessionUser {
  id: number | string;
  name?: string;
  email?: string;
  role: UserRole;
}

interface AuthContextType {
  user: SessionUser | null;
  isLoggedIn: boolean;
  isAdmin: boolean;
  login: (userData: SessionUser) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoggedIn: false,
  isAdmin: false,
  login: () => {},
  logout: () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);

  // Lee la sesión guardada al montar
  useEffect(() => {
    const raw =
      sessionStorage.getItem("userSession") ||
      localStorage.getItem("userSession");
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as SessionUser;
        setUser(parsed);
      } catch {
        setUser(null);
      }
    }
  }, []);

  const login = useCallback((userData: SessionUser) => {
    sessionStorage.setItem("userSession", JSON.stringify(userData));
    setUser(userData);
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem("userSession");
    localStorage.removeItem("userSession");
    setUser(null);
    // Redirigir al login
    window.location.href = "/login";
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoggedIn: !!user,
        isAdmin: user?.role === "admin",
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
