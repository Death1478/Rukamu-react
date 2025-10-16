import React, { useEffect, useState } from "react";
import { PopularContent } from "@/components/PopularContent";
import { VisitorStats } from "@/components/VisitorStats";
import { VisitorDemographics } from "@/components/VisitorDemographics";
import { DownloadTrendsChart } from "@/components/DownloadTrendsChart";
import { ChartLine } from "lucide-react";

export const AnalyticsPage = () => {
  const [popularContent, setPopularContent] = useState([]);
  const [loading, setLoading] = useState(true);
  const API_BASE_URL = import.meta.env.VITE_APP_API_BASE_URL;

  useEffect(() => {
    const fetchPopularContent = async () => {
      try {
        const res = await fetch(
          `${API_BASE_URL}/api/v2/analytics/popular-contents`,
          {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
            },
          }
        );
        const data = await res.json();
        setPopularContent(data?.data || []);
      } catch (error) {
        console.error("Gagal memuat data konten populer:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchPopularContent();
  }, [API_BASE_URL]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="flex items-center space-x-3">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
          <span className="text-gray-600 font-medium">
            Memuat data analytics...
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4 lg:p-6 space-y-8">
      {/* Header Section */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6 mb-6">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-700 rounded-xl flex items-center justify-center">
            <ChartLine className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-blue-500 bg-clip-text text-transparent">
              Analytics Dashboard
            </h1>
            <p className="text-gray-600 text-sm">
              Pantau performa konten dan pengunjung website Anda
            </p>
          </div>
        </div>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <PopularContent contentData={popularContent} />
        <VisitorStats />
        <VisitorDemographics />
      </div>

      {/* Chart Section */}
      <DownloadTrendsChart />
    </div>
  );
};

export default AnalyticsPage;
