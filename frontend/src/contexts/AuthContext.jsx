// frontend/src/contexts/AuthContext.jsx
import React, { createContext, useEffect, useState } from "react";
import API from "../api/axios";

export const AuthContext = createContext({
  user: null,
  login: () => {},
  logout: () => {},
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const u = localStorage.getItem("user");
      return u ? JSON.parse(u) : null;
    } catch {
      return null;
    }
  });

  // Login: persist user & token, set axios header, update state
  const login = (userObj, token) => {
    if (!userObj || !token) return;
    try {
      localStorage.setItem("user", JSON.stringify(userObj));
      localStorage.setItem("token", token);
      API.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      setUser(userObj);
    } catch (err) {
      console.error("AuthProvider.login error:", err);
    }
  };

  // Logout: clear storage, clear axios header, clear react state
  const logout = () => {
    try {
      localStorage.removeItem("user");
      localStorage.removeItem("token");
      if (API.defaults.headers && API.defaults.headers.common) {
        delete API.defaults.headers.common["Authorization"];
      }
      setUser(null);
      // optional: redirect to login
      // window.location.href = "/login";
    } catch (err) {
      console.error("AuthProvider.logout error:", err);
    }
  };

  // On mount: restore axios header from localStorage if token exists
  useEffect(() => {
    const t = localStorage.getItem("token");
    if (t) {
      API.defaults.headers.common["Authorization"] = `Bearer ${t}`;
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
