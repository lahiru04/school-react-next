"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { login as loginRequest, TOKEN_STORAGE_KEY, USER_STORAGE_KEY } from "@/lib/apiClient";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [ready, setReady] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const storedToken = window.localStorage.getItem(TOKEN_STORAGE_KEY);
    const storedUser = window.localStorage.getItem(USER_STORAGE_KEY);
    if (storedToken) setToken(storedToken);
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        // ignore corrupt storage
      }
    }
    setReady(true);
  }, []);

  async function login(username, password) {
    const data = await loginRequest(username, password);
    // LoginResponseDTO: { success, message, userId, username, fullName, role, token }
    if (!data?.success) {
      throw new Error(data?.message || "Invalid username or password");
    }
    const nextUser = {
      userId: data.userId,
      username: data.username,
      fullName: data.fullName,
      role: data.role,
    };
    window.localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
    window.localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(nextUser));
    setToken(data.token);
    setUser(nextUser);
    return nextUser;
  }

  function logout() {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    window.localStorage.removeItem(USER_STORAGE_KEY);
    setToken(null);
    setUser(null);
    router.push("/login");
  }

  const value = useMemo(
    () => ({ user, token, isAuthenticated: !!token, ready, login, logout }),
    [user, token, ready]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
