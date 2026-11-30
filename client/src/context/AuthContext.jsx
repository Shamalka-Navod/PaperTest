
import {
  createContext,
  useState,
  useEffect,
  useCallback,
} from "react";

import api from "../services/api";

const AuthContext = createContext();

// =====================================================
// AUTH PROVIDER
// =====================================================

export function AuthProvider({ children }) {

  // =====================================================
  // LOAD USER FROM LOCAL STORAGE
  // =====================================================

  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem(
        "peperTasteUser"
      );

      return savedUser ? JSON.parse(savedUser) : null;

    } catch (error) {
      console.error("Error loading user:", error);
      return null;
    }
  });

  const [loading, setLoading] = useState(false);

  // =====================================================
  // SAVE USER TO LOCAL STORAGE
  // =====================================================

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem(
          "peperTasteUser",
          JSON.stringify(user)
        );
      } else {
        localStorage.removeItem("peperTasteUser");
      }

    } catch (error) {
      console.error("Error saving user:", error);
    }
  }, [user]);

  // =====================================================
  // LOGIN
  // ADMIN + CUSTOMER
  // =====================================================

  const login = async (username, password) => {
    setLoading(true);

    try {
      const response = await api.post(
        "/auth/login",
        {
          username: username.trim(),
          password,
        }
      );

      const data = response.data;

      if (!data.success) {
        return {
          success: false,
          message: data.message || "Login failed.",
        };
      }

      // Create logged user object
      const loggedUser = {
        id: data.user.id,
        firstName: data.user.firstName || "",
        lastName: data.user.lastName || "",
        username: data.user.username || "",
        email: data.user.email || "",
        phone: data.user.phone || "",
        address: data.user.address || "",
        city: data.user.city || "",
        postalCode: data.user.postalCode || "",
        profileImage: data.user.profileImage || null,
        role: data.role,
      };

      // Save JWT Token
      localStorage.setItem(
        "peperTasteToken",
        data.token
      );

      // Update Auth Context
      setUser(loggedUser);

      return {
        success: true,
        user: loggedUser,
        role: data.role,
        token: data.token,
      };

    } catch (error) {
      console.error("Login Error:", error);

      return {
        success: false,
        message:
          error.response?.data?.message ||
          "Unable to connect to server. Please try again.",
      };

    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // CUSTOMER REGISTER
  // =====================================================

  const register = async (userData) => {
    setLoading(true);

    try {
      // Prepare registration data
      const registrationData = {
        firstName: userData.firstName?.trim() || "",
        lastName: userData.lastName?.trim() || "",
        username: userData.username?.trim() || "",
        email: userData.email?.trim().toLowerCase() || "",
        phone: userData.phone?.trim() || "",
        password: userData.password || "",
      };

      // Send registration request
      const response = await api.post(
        "/auth/register",
        registrationData
      );

      const data = response.data;

      if (!data.success) {
        return {
          success: false,
          message:
            data.message || "Registration failed.",
        };
      }

      // Create customer object
      const loggedUser = {
        id: data.user.id,
        firstName: data.user.firstName || "",
        lastName: data.user.lastName || "",
        username: data.user.username || "",
        email: data.user.email || "",
        phone: data.user.phone || "",
        address: data.user.address || "",
        city: data.user.city || "",
        postalCode: data.user.postalCode || "",
        profileImage: data.user.profileImage || null,
        role: data.role || "customer",
      };

      // Save JWT Token
      localStorage.setItem(
        "peperTasteToken",
        data.token
      );

      // Update Auth Context
      setUser(loggedUser);

      return {
        success: true,
        user: loggedUser,
        role: data.role,
        token: data.token,
      };

    } catch (error) {
      console.error("Register Error:", error);

      return {
        success: false,
        message:
          error.response?.data?.message ||
          "Unable to connect to server. Please try again.",
      };

    } finally {
      setLoading(false);
    }
  };

  // =====================================================
  // UPDATE USER PROFILE
  // =====================================================

  const updateUser = useCallback((updatedData) => {

    setUser((previousUser) => {
      if (!previousUser) return previousUser;

      return {
        ...previousUser,
        ...updatedData,
      };
    });

  }, []);

  // =====================================================
  // LOGOUT
  // =====================================================

  const logout = useCallback(() => {

    setUser(null);

    localStorage.removeItem("peperTasteUser");
    localStorage.removeItem("peperTasteToken");

  }, []);

  // =====================================================
  // AUTH CONTEXT VALUES
  // =====================================================

  const contextValue = {
    user,
    loading,

    login,
    register,
    updateUser,
    logout,

    isLoggedIn: !!user,

    isAdmin: user?.role === "admin",

    isCustomer: user?.role === "customer",
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
}

export default AuthContext;
