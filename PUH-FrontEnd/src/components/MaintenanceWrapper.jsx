import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";

const MaintenanceWrapper = () => {
  const [maintenance, setMaintenance] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const token = localStorage.getItem("auth_token");
  const API_BASE_URL = import.meta.env.VITE_APP_API_BASE_URL;

  useEffect(() => {
    const checkMaintenance = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/v2/settings/maintenance`);
        const result = await res.json();
        if (result.status === "error" && result.data?.maintenance === "1") {
          setMaintenance(true);
        }
      } catch (err) {
        console.info("maintenance");
      } finally {
        setLoading(false);
      }
    };

    checkMaintenance();
  }, []);

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }

    fetch(`${API_BASE_URL}/api/v2/profile`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then((result) => {
        setIsAdmin(result.data?.role === "admin");
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [token]);

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem("auth_token");
      if (!token) {
        window.location.href = "/login";
        return;
      }

      await fetch(`${API_BASE_URL}/api/logout`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      localStorage.removeItem("auth_token");
      localStorage.removeItem("user_data");
      window.location.href = "/login";
    } catch (error) {
      console.error("Logout error:", error);
      localStorage.removeItem("auth_token");
      localStorage.removeItem("user_data");
      window.location.href = "/login";
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        Loading...
      </div>
    );
  }

  if (maintenance && !isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gray-900 text-white text-center px-4">
        <h1 className="text-3xl font-bold mb-4">🚧 Website dalam Perbaikan</h1>
        <p className="text-gray-300 mb-6">
          Silakan kembali beberapa saat lagi.
        </p>
        <button
          onClick={handleLogout}
          className="px-6 py-2 bg-red-600 hover:bg-red-700 rounded-lg font-semibold transition"
        >
          Keluar
        </button>
      </div>
    );
  }

  return <Outlet />;
};

export default MaintenanceWrapper;
