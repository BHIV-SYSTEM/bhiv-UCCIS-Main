
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState
} from "react";

import API from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    window.location.replace("/login");
  }, []);

  const refreshUser = useCallback(async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setUser(null);
      return null;
    }

    try {
      const response = await API.get("/v2/auth/me");
      const authenticatedUser = response.data?.user;

      if (!authenticatedUser) {
        throw new Error("Invalid user session");
      }

      localStorage.setItem("user", JSON.stringify(authenticatedUser));
      setUser(authenticatedUser);

      return authenticatedUser;
    } catch (error) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      setUser(null);
      return null;
    }
  }, []);

  useEffect(() => {
    let active = true;

    refreshUser().finally(() => {
      if (active) setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [refreshUser]);

  return (
    <AuthContext.Provider
      value={{ user, loading, logout, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
}
