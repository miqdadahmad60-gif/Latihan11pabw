import { createContext, useContext, useEffect, useState } from "react";
import { apiRequest } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem("access_token"));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(token));
  const [authError, setAuthError] = useState("");

  function clearSession() {
    localStorage.removeItem("access_token");
    setToken(null);
    setUser(null);
    setLoading(false);
  }

  useEffect(() => {
    window.addEventListener("auth:expired", clearSession);
    return () => window.removeEventListener("auth:expired", clearSession);
  }, []);

  // Memeriksa token ke GET /auth/me saat halaman dimuat
  useEffect(() => {
    if (!token || user) return;
    setLoading(true);
    apiRequest("/auth/me")
      .then((res) => {
        setUser(res?.data?.user ?? res?.user ?? res?.data ?? res);
        setAuthError("");
      })
      // 401 ditangani event auth:expired; error lain tidak menghapus token
      .catch((err) => setAuthError(err.message))
      .finally(() => setLoading(false));
  }, [token]);

  function login(newToken, newUser) {
    localStorage.setItem("access_token", newToken);
    setUser(newUser);
    setToken(newToken);
    setAuthError("");
  }

  async function logout() {
    try {
      await apiRequest("/auth/logout", { method: "POST" });
    } finally {
      clearSession();
    }
  }

  const value = { token, user, loading, authError, isLoggedIn: Boolean(token), login, logout };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
