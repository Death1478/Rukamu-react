import React, { useEffect, useState } from "react";
import { FileImage, Download, Star, Users } from "lucide-react";
import { useNotification } from "@/components/Notification";

export default function AnalyticsCards() {
  const [stats, setStats] = useState(null);
  const API_BASE_URL = import.meta.env.VITE_APP_API_BASE_URL;
  const { showNotification } = useNotification();

  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    // if (!token) return;

    const fetchStats = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/v2/analytics/dashboard`, {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        });
        const result = await res.json();
        const data = result.data;
        // console.log("Dashboard Stats:", data);
        setStats(data);
      } catch (err) {
        console.error("Gagal mengambil statistik:", err);
        showNotification(err.message, "error");
      }
    };

    fetchStats();
  }, [API_BASE_URL]);

  if (!stats) return <p>Loading...</p>;

  const cards = [
    {
      title: "Total Konten",
      value: stats.totalContent,
      icon: <FileImage className="h-6 w-6 text-blue-600" />,
      iconBg: "bg-blue-50",
    },
    {
      title: "Unduhan Gratis",
      value: stats.freeDownloads,
      icon: <Download className="h-6 w-6 text-green-600" />,
      iconBg: "bg-green-50",
    },
    {
      title: "Unduhan Berbayar",
      value: stats.premiumDownloads,
      icon: <Star className="h-6 w-6 text-yellow-600" />,
      iconBg: "bg-yellow-50",
    },
    {
      title: "Pengunjung Hari Ini",
      value: stats.todayVisitors,
      icon: <Users className="h-6 w-6 text-purple-600" />,
      iconBg: "bg-purple-50",
    },
  ];

  return (
    <div className="flex flex-wrap gap-4 justify-between">
      {cards.map((card, index) => (
        <div
          key={index}
          className="flex-grow basis-[200px] bg-white rounded-xl p-6 shadow-sm border border-gray-100"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 mb-1">{card.title}</p>
              <p className="text-2xl font-bold text-gray-900">{card.value}</p>
            </div>
            <div className={`${card.iconBg} p-3 rounded-lg`}>{card.icon}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
