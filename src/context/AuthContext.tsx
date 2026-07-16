import React, { createContext, useContext, useState, useEffect } from "react";
import { api, UserProfile, Order } from "../services/api";

interface AuthContextType {
  token: string | null;
  user: UserProfile | null;
  orders: Order[];
  loading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (fullName: string, email: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateProfile: (profile: Partial<UserProfile>) => void;
  refreshOrders: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [token, setToken] = useState<string | null>(localStorage.getItem("veldet_token"));
  const [user, setUser] = useState<UserProfile | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem("veldet_token");
      const storedUser = localStorage.getItem("veldet_user");

      if (storedToken && storedUser) {
        setToken(storedToken);
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);

        // Load orders
        try {
          const userOrders = await api.getOrderHistory(parsedUser.id);
          setOrders(userOrders);
        } catch (e) {
          console.error("Failed loading order history during init auth", e);
        }
      }
      setLoading(false);
    };

    initAuth();
  }, [token]);

  const login = async (email: string, password: string): Promise<boolean> => {
    setLoading(true);
    const result = await api.login(email, password);
    if (result) {
      localStorage.setItem("veldet_token", result.token);
      localStorage.setItem("veldet_user", JSON.stringify(result.user));
      setToken(result.token);
      setUser(result.user);

      const userOrders = await api.getOrderHistory(result.user.id);
      setOrders(userOrders);
      setLoading(false);
      return true;
    }
    setLoading(false);
    return false;
  };

  const register = async (fullName: string, email: string, password: string): Promise<boolean> => {
    setLoading(true);
    const result = await api.register(fullName, email, password);
    if (result) {
      localStorage.setItem("veldet_token", result.token);
      localStorage.setItem("veldet_user", JSON.stringify(result.user));
      setToken(result.token);
      setUser(result.user);
      setOrders([]);
      setLoading(false);
      return true;
    }
    setLoading(false);
    return false;
  };

  const logout = () => {
    localStorage.removeItem("veldet_token");
    localStorage.removeItem("veldet_user");
    setToken(null);
    setUser(null);
    setOrders([]);
  };

  const updateProfile = (profile: Partial<UserProfile>) => {
    if (user) {
      const updated = { ...user, ...profile };
      localStorage.setItem("veldet_user", JSON.stringify(updated));
      setUser(updated);

      // Persist to database emulated list
      const users = JSON.parse(localStorage.getItem("veldet_users") || "[]");
      const idx = users.findIndex((u: any) => u.id === user.id);
      if (idx !== -1) {
        users[idx] = { ...users[idx], ...profile };
        localStorage.setItem("veldet_users", JSON.stringify(users));
      }
    }
  };

  const refreshOrders = async () => {
    if (user) {
      const userOrders = await api.getOrderHistory(user.id);
      setOrders(userOrders);
    }
  };

  return (
    <AuthContext.Provider value={{ token, user, orders, loading, login, register, logout, updateProfile, refreshOrders }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};