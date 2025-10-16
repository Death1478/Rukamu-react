import React, { useEffect, useState } from "react";
import { Users, Calendar, BarChart3, TrendingUp } from "lucide-react";

export const VisitorStats = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const API_BASE_URL = import.meta.env.VITE_APP_API_BASE_URL;

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/v2/visitors/stats`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
      },
    })
      .then((res) => res.json())
      .then((result) => {
        setStats(result.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching visitor stats:", err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-gray-200/50 animate-pulse">
        <div className="h-6 bg-gray-300 rounded-lg w-3/4 mb-4"></div>
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="flex justify-between">
              <div className="h-4 bg-gray-300 rounded w-1/2"></div>
              <div className="h-4 bg-gray-300 rounded w-1/4"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg border border-gray-200/50">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">
          Statistik Pengunjung
        </h3>
        <div className="text-center py-8">
          <p className="text-sm text-gray-500">Gagal memuat data pengunjung</p>
        </div>
      </div>
    );
  }

  const statItems = [
    {
      label: "Pengunjung Hari Ini",
      value: stats.today,
      color: "from-blue-500 to-blue-600",
      icon: Users,
    },
    {
      label: "Pengunjung Minggu Ini",
      value: stats.week,
      color: "from-emerald-500 to-emerald-600",
      icon: Calendar,
    },
    {
      label: "Pengunjung Bulan Ini",
      value: stats.month,
      color: "from-purple-500 to-purple-600",
      icon: BarChart3,
    },
    {
      label: "Bounce Rate",
      value: stats.bounce_rate,
      color: "from-orange-500 to-orange-600",
      icon: TrendingUp,
    },
  ];

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200/50">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-800">
          Statistik Pengunjung
        </h3>
        <div className="w-2 h-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full animate-pulse"></div>
      </div>

      <div className="space-y-4">
        {statItems.map(({ label, value, color, icon: Icon }) => (
          <div
            key={label}
            className="group hover:bg-gray-50/50 rounded-xl p-3 transition-all duration-200"
          >
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-3">
                <div
                  className={`w-8 h-8 bg-gradient-to-r ${color} rounded-xl flex items-center justify-center text-white text-sm`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-sm text-gray-600 font-medium">
                  {label}
                </span>
              </div>
              <span className="text-sm font-bold text-gray-800 group-hover:text-blue-600 transition-colors duration-200">
                {value}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
