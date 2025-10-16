import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const Logout = () => {
  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_APP_API_BASE_URL;

  useEffect(() => {
    const doLogout = async () => {
      try {
        const token = localStorage.getItem("auth_token");

        if (token) {
          await fetch(`${API_BASE_URL}/api/logout`, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          });
        }

        localStorage.removeItem("auth_token");
        localStorage.removeItem("user_data");

        navigate("/login", { replace: true });
      } catch (error) {
        console.error("Logout error:", error);

        localStorage.removeItem("auth_token");
        localStorage.removeItem("user_data");
        navigate("/login", { replace: true });
      }
    };

    doLogout();
  }, [navigate, API_BASE_URL]);

  return <div className="p-6 text-center">Sedang logout...</div>;
};

export default Logout;