import { createContext, useContext, useEffect, useState } from "react";
import { apiRequest } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [user, setUser] = useState(null);
  // true selama token yang tersimpan masih diperiksa ke /auth/me
  const [checking, setChecking] = useState(Boolean(localStorage.getItem("token")));

  function clearSession() {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  }

  // Periksa token ke GET /auth/me supaya tetap login setelah halaman dimuat ulang
  useEffect(() => {
    if (!token) {
      setChecking(false);
      return;
    }
    apiRequest("/auth/me")
      .then((me) => setUser(me))
      .catch((err) => {
        if (err.status === 401) clearSession();
      })
      .finally(() => setChecking(false));
  }, [token]);

  // client.js mengirim event ini kalau server membalas 401
  useEffect(() => {
    window.addEventListener("auth-expired", clearSession);
    return () => window.removeEventListener("auth-expired", clearSession);
  }, []);

  function login(newToken, newUser) {
    localStorage.setItem("token", newToken);
    setToken(newToken);
    setUser(newUser);
  }

  async function logout() {
    try {
      await apiRequest("/auth/logout", { method: "POST" });
    } catch {
      // tetap keluar di sisi browser walaupun request gagal
    }
    clearSession();
  }

  return (
    <AuthContext.Provider value={{ token, user, checking, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
