"use client";

import { createContext, useState, useEffect, useContext } from "react";
import Cookies from "js-cookie";
import api from "../services/api";
import { useRouter } from "next/navigation";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const loadUserFromCookies = async () => {
      const token = Cookies.get("token");
      const storedUser = localStorage.getItem("user");

      if (token && storedUser) {
        setUser(JSON.parse(storedUser));
      }
      setLoading(false);
    };
    loadUserFromCookies();
  }, []);

  const login = async (email, password) => {
    try {
      const { data } = await api.post("/users/login", { email, password });

      Cookies.set("token", data.token, { expires: 30 }); // 30 days
      localStorage.setItem("user", JSON.stringify(data));

      setUser(data);
      router.push("/dashboard");
      return { success: true };
    } catch (error) {
      console.error("Login failed", error);
      return {
        success: false,
        message: error.response?.data?.message || "Login failed",
      };
    }
  };

  const logout = () => {
    Cookies.remove("token");
    localStorage.removeItem("user");
    setUser(null);
    router.push("/login");
  };

  const hasRole = (role) => {
    return user?.role === role;
  };

  const hasPermission = (permission) => {
    // Import is done inline to avoid circular dependency issues
    const {
      hasPermission: checkPermission,
    } = require("../utils/rolePermissions");
    return user?.role ? checkPermission(user.role, permission) : false;
  };

  return (
    <AuthContext.Provider
      value={{ user, login, logout, loading, hasRole, hasPermission }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
