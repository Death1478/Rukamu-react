import { useEffect, useState } from "react";
import {
  X,
  Download,
  ChevronDown,
  Eye,
  Calendar,
  FileText,
  Tag,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useNotification } from "@/components/Notification";

export const ContentDetailModal = ({
  isOpen,
  onClose,
  content,
  sidebarOpen,
  isMobile,
}) => {
  const [isDownloadOpen, setIsDownloadOpen] = useState(false);
  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_APP_API_BASE_URL;
  const { showNotification } = useNotification();

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen || !content) return null;

  const formatPrice = (price) => {
    return price > 0 ? `Rp ${price.toLocaleString("id-ID")}` : "Gratis";
  };

  const transactions = async () => {
    const token = localStorage.getItem("auth_token");
    if (!token) {
      navigate("/login");
      return;
    }

    if (content.price > 0) {
      try {
        const res = await fetch(
          `${API_BASE_URL}/api/v2/payment/create-transaction`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              content_id: content.id,
            }),
          }
        );

        const result = await res.json();
        const data = result.data;

        if (data.already_paid) {
          showNotification(
            "Konten sudah pernah dibeli, langsung unduh.",
            "info"
          );
          handleDownload();
          return;
        }

        if (data.snap_token) {
          window.snap.pay(data.snap_token, {
            onSuccess: function (result) {
              showNotification(
                "Pembayaran berhasil! Silakan unduh file.",
                "success"
              );
              handleDownload();
            },
            onPending: function (result) {
              showNotification("Menunggu pembayaran...", "warning");
            },
            onError: function (result) {
              showNotification("Pembayaran gagal!", "error");
            },
          });
        } else {
          showNotification("Gagal membuat transaksi.", "error");
        }
      } catch (err) {
        console.error(err);
        showNotification("Terjadi kesalahan saat membuat transaksi.", "error");
      }
    } else {
      handleDownload();
    }
  };

  const handleDownload = async () => {
    try {
      const token = localStorage.getItem("auth_token");
      const res = await fetch(
        `${API_BASE_URL}/api/v2/content/${content.id}/download`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!res.ok) throw new Error("Gagal mengunduh file");

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${content.title}.zip`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      setIsDownloadOpen(false);

      showNotification("Download dimulai...", "success");
    } catch (err) {
      console.error(err);
      showNotification(err.message, "error");
    }
  };

  const getModalStyles = () => {
    if (isMobile) {
      return {
        left: 0,
        right: 0,
        marginLeft: 0,
        marginRight: 0,
      };
    } else {
      const sidebarWidth = sidebarOpen ? 256 : 64;
      return {
        left: `${sidebarWidth}px`,
        right: 0,
        marginLeft: 0,
        marginRight: 0,
      };
    }
  };

  const modalStyles = getModalStyles();

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-[9999] mt-16"
      // style={modalStyles}
      onClick={onClose}
    >
      <div
        className="p-4 w-full h-full flex items-center justify-center"
        style={{
          marginLeft: !isMobile ? (sidebarOpen ? "256px" : "64px") : "0px",
        }}
      >
        <div
          className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl flex flex-col max-h-[90vh] sm:max-h-[85vh] relative"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            className="absolute top-4 right-4 z-50 p-2 bg-white/90 backdrop-blur-sm rounded-full text-gray-600 hover:text-gray-800 hover:bg-white transition-all duration-200 shadow-lg"
            onClick={onClose}
          >
            <X className="h-5 w-5" />
          </button>

          <div className="flex-1 overflow-y-auto scrollbar-hide">
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-4 sm:p-6">
              {content.file_type?.startsWith("image/") ? (
                <div className="relative group">
                  <img
                    src={content.thumbnail}
                    alt={content.title}
                    className="w-full max-h-48 sm:max-h-64 md:max-h-80 object-contain rounded-xl shadow-md"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300 rounded-xl flex items-center justify-center">
                    <Eye className="text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300 h-8 w-8" />
                  </div>
                </div>
              ) : content.file_type?.startsWith("video/") ? (
                <video
                  src={content.video_preview}
                  controls
                  controlsList="nodownload"
                  onContextMenu={(e) => e.preventDefault()}
                  className="w-full max-h-48 sm:max-h-64 md:max-h-80 object-contain rounded-xl shadow-md"
                />
              ) : (
                <div className="w-full h-32 sm:h-48 bg-gradient-to-br from-blue-100 to-purple-100 rounded-xl flex items-center justify-center">
                  <FileText className="h-12 w-12 sm:h-16 sm:w-16 text-gray-400" />
                </div>
              )}
            </div>

            {/* Content Details */}
            <div className="p-4 sm:p-6">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6 leading-tight pr-12">
                {content.title}
              </h2>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-4 sm:mb-6">
                <div className="bg-blue-50 rounded-lg p-3 text-center">
                  <div className="text-lg sm:text-2xl font-bold text-blue-600">
                    {content.download_count || 0}
                  </div>
                  <div className="text-xs text-blue-600 font-medium">
                    Downloads
                  </div>
                </div>
                <div className="bg-green-50 rounded-lg p-3 text-center">
                  <div className="text-sm sm:text-lg font-bold text-green-600">
                    {formatPrice(content.price)}
                  </div>
                  <div className="text-xs text-green-600 font-medium">
                    Harga
                  </div>
                </div>
                <div className="bg-purple-50 rounded-lg p-3 text-center">
                  <div className="text-xs sm:text-sm font-bold text-purple-600">
                    {content.file_size_formatted || "N/A"}
                  </div>
                  <div className="text-xs text-purple-600 font-medium">
                    Ukuran
                  </div>
                </div>
                {content.width && content.height && (
                  <div className="bg-orange-50 rounded-lg p-3 text-center">
                    <div className="text-xs sm:text-sm font-bold text-orange-600">
                      {content.width}x{content.height}
                    </div>
                    <div className="text-xs text-orange-600 font-medium">
                      Resolusi
                    </div>
                  </div>
                )}
              </div>

              {/* Metadata */}
              <div className="space-y-4">
                {content.category?.name && (
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Tag className="h-4 w-4 text-indigo-600" />
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900 text-sm">
                        Kategori
                      </div>
                      <div className="text-gray-600 text-sm">
                        {content.category.name}
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <FileText className="h-4 w-4 text-gray-600" />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900 text-sm">
                      Tipe File
                    </div>
                    <div className="text-gray-600 font-mono text-xs sm:text-sm">
                      {content.file_type}
                    </div>
                  </div>
                </div>

                {content.tags && content.tags.length > 0 && (
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Tag className="h-4 w-4 text-yellow-600" />
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold text-gray-900 mb-2 text-sm">
                        Tags
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {content.tags.map((tag, index) => (
                          <span
                            key={index}
                            className="px-2 sm:px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs sm:text-sm font-medium"
                          >
                            {tag.name}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {content.description && (
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <FileText className="h-4 w-4 text-green-600" />
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900 text-sm">
                        Deskripsi
                      </div>
                      <div className="text-gray-600 leading-relaxed text-sm">
                        {content.description}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Fixed Download Button */}
          <div className="flex-shrink-0 border-t border-gray-200 p-4 sm:p-6 bg-white relative z-40">
            <div className="relative">
              <button
                onClick={() => setIsDownloadOpen(!isDownloadOpen)}
                className="w-full inline-flex justify-center items-center gap-2 px-4 sm:px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 font-semibold text-sm sm:text-base"
              >
                <Download className="w-4 h-4 sm:w-5 sm:h-5" />
                Download
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    isDownloadOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {isDownloadOpen && (
                <div className="absolute bottom-full left-0 right-0 mb-2 bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden z-50">
                  <div className="py-2">
                    <button
                      onClick={transactions}
                      className="w-full flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-700 transition-colors duration-150 text-left text-sm sm:text-base"
                    >
                      <Download className="w-4 h-4" />
                      <span className="font-medium">Download Semua (ZIP)</span>
                    </button>

                    <hr className="my-1 border-gray-200" />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContentDetailModal;
