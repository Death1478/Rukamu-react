import { useState } from "react";
import ContentDetailModal from "./ContentDetailModal";
import { useNotification } from "@/components/Notification";

export default function ProductFeed({
  products = [],
  sidebarOpen = true,
  isMobile = false,
}) {
  const [selectedContent, setSelectedContent] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [hoveredId, setHoveredId] = useState(null);
  const API_BASE_URL = import.meta.env.VITE_APP_API_BASE_URL;
  const { showNotification } = useNotification();

  const handleContentClick = async (id) => {
    try {
      const token = localStorage.getItem("auth_token");
      const res = await fetch(`${API_BASE_URL}/api/v2/content/${id}`, {
        headers: { 
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });
      if (!res.ok) throw new Error("Gagal mengambil data konten");

      const result = await res.json();

      const data = result.data;

      // console.log("Content data:", data);
      setSelectedContent(data.content);
      setIsModalOpen(true);
    } catch (err) {
      // console.error(err);
      // alert(err.message);
      showNotification(err.message, "error");
    }
  };

  const formatPrice = (price) => {
    if (!price || price === 0) {
      return (
        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-sm">
          Gratis
        </span>
      );
    }
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(price);
  };

  return (
    <>
      {/* Enhanced Grid Layout */}
      <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-6 space-y-6">
        {products.map((product) => (
          <div
            key={product.id}
            className="break-inside-avoid group cursor-pointer"
            onClick={() => handleContentClick(product.id)}
            onMouseEnter={() => setHoveredId(product.id)}
            onMouseLeave={() => setHoveredId(null)}
          >
            {/* Enhanced Card with Glassmorphism */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200/50 group-hover:scale-105 group-hover:-translate-y-1">
              {/* Image Container with Overlay */}
              <div className="relative overflow-hidden">
                <img
                  src={product.thumbnail}
                  alt={product.title}
                  className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-110"
                  loading="lazy"
                />

                {/* Gradient Overlay on Hover */}
                <div
                  className={`absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent transition-opacity duration-300 ${
                    hoveredId === product.id ? "opacity-100" : "opacity-0"
                  }`}
                />

                {/* Floating Action Button */}
                <div
                  className={`absolute top-3 right-3 transition-all duration-300 ${
                    hoveredId === product.id
                      ? "opacity-100 translate-y-0"
                      : "opacity-0 -translate-y-2"
                  }`}
                >
                  <div className="w-8 h-8 bg-white/90 backdrop-blur-sm rounded-xl flex items-center justify-center shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-110">
                    <svg
                      className="w-4 h-4 text-gray-700"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                      />
                    </svg>
                  </div>
                </div>

                {/* Category Badge */}
                {product.category && (
                  <div className="absolute top-3 left-3 opacity-70">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-xl text-xs font-semibold bg-white/90 backdrop-blur-sm text-gray-700 shadow-sm border border-gray-200/50">
                      {product.category}
                    </span>
                  </div>
                )}
              </div>

              {/* Enhanced Content Section */}
              <div className="p-4">
                {/* Title */}
                {product.title && (
                  <h3 className="font-semibold text-gray-800 text-sm mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors duration-200">
                    {product.title}
                  </h3>
                )}

                {/* Description */}
                {product.description && (
                  <p className="text-gray-600 text-xs mb-3 line-clamp-2 leading-relaxed">
                    {product.description}
                  </p>
                )}

                {/* Bottom Section */}
                <div className="flex items-center justify-between">
                  {/* Price */}
                  <div className="flex-1">
                    {product.price !== undefined ? (
                      <div className="text-sm font-bold text-gray-800">
                        {formatPrice(product.price)}
                      </div>
                    ) : null}
                  </div>

                  {/* Creator Avatar */}
                  {product.creator && (
                    <div className="flex items-center space-x-2">
                      <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center shadow-sm">
                        <span className="text-white text-xs font-semibold">
                          {product.creator.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Tags */}
                {product.tags && product.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-3">
                    {product.tags.slice(0, 2).map((tag, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-2 py-0.5 rounded-lg text-xs bg-gray-100/80 text-gray-600 border border-gray-200/50"
                      >
                        {tag}
                      </span>
                    ))}
                    {product.tags.length > 2 && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-lg text-xs bg-gradient-to-r from-blue-500/10 to-purple-600/10 text-blue-600 border border-blue-200/50">
                        +{product.tags.length - 2}
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Interactive Bottom Accent */}
              <div
                className={`h-1 bg-gradient-to-r from-blue-500 to-purple-600 transition-all duration-300 ${
                  hoveredId === product.id ? "opacity-100" : "opacity-0"
                }`}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Loading Skeleton */}
      {products.length === 0 && (
        <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-6 space-y-6">
          {[...Array(8)].map((_, index) => (
            <div key={index} className="break-inside-avoid">
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl overflow-hidden shadow-lg border border-gray-200/50 animate-pulse">
                <div className="bg-gray-300 h-48 w-full" />
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-gray-300 rounded w-3/4" />
                  <div className="h-3 bg-gray-300 rounded w-full" />
                  <div className="h-3 bg-gray-300 rounded w-2/3" />
                  <div className="flex justify-between items-center">
                    <div className="h-4 bg-gray-300 rounded w-1/3" />
                    <div className="w-6 h-6 bg-gray-300 rounded-lg" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Enhanced Modal */}
      <ContentDetailModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        content={selectedContent}
        sidebarOpen={sidebarOpen}
        isMobile={isMobile}
      />
    </>
  );
}
