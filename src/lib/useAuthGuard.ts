import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { API_BASE_URL } from "../config";

/**
 * Checks token validity on mount and optionally on dependencies.
 * If token is missing or invalid, redirects to login.
 */
export function useAuthGuard() {
  const navigate = useNavigate();

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/login", { replace: true });
        return;
      }

      try {
        
        await axios.get(`${API_BASE_URL}/api/account/me`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        // If success, do nothing
      } catch (error: any) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login", { replace: true });
      }
    };
    checkAuth();
  }, [navigate]);
}
