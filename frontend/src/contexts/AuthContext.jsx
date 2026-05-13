import { createContext, useContext, useState, useEffect } from "react";
import api from "../services/api";
import toast from "react-hot-toast";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("@taskflow:token");
    const savedUser = localStorage.getItem("@taskflow:user");

    if (token && savedUser) {
      setUser(JSON.parse(savedUser));
    }

    setLoading(false);
  }, []);

  async function login(email, password) {
    try {
      const response = await api.post("/auth/login", { email, password });
      const { user, token } = response.data;

      localStorage.setItem("@taskflow:token", token);
      localStorage.setItem("@taskflow:user", JSON.stringify(user));

      setUser(user);
      toast.success("Login realizado com sucesso!");
      return true;
    } catch (error) {
      const message = error.response?.data?.error || "Erro ao fazer login.";
      toast.error(message);
      return false;
    }
  }

  async function register(name, email, password) {
    try {
      const response = await api.post("/auth/register", {
        name,
        email,
        password
      });
      const { user, token } = response.data;

      localStorage.setItem("@taskflow:token", token);
      localStorage.setItem("@taskflow:user", JSON.stringify(user));

      setUser(user);
      toast.success("Cadastro realizado com sucesso!");
      return true;
    } catch (error) {
      const message = error.response?.data?.error || "Erro ao cadastrar.";
      toast.error(message);
      return false;
    }
  }

  function logout() {
    localStorage.removeItem("@taskflow:token");
    localStorage.removeItem("@taskflow:user");
    setUser(null);
    toast.success("Logout realizado!");
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, signed: !!user, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}