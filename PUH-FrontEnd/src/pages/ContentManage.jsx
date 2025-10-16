import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Eye,
  EyeOff,
  Edit,
  Trash2,
  Filter,
  Download,
  DollarSign,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { ConfirmModal } from "@/components/ConfirmModal";
import { useNotification } from "@/components/Notification";

const ContentManage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterPrice, setFilterPrice] = useState("all");
  const [contentList, setContentList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_APP_API_BASE_URL;
  const token = localStorage.getItem("auth_token");
  const [productList, setProductList] = useState([]);

  // Pagination states
  const [page, setPage] = useState(1);
  const [perPage] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [paginationLoading, setPaginationLoading] = useState(false);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState({ id: null, type: null });
  const { showNotification } = useNotification();
  const fetchProducts = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/products`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!res.ok) throw new Error("Gagal memuat produk/layanan");

      const result = await res.json();
      // console.log(result.data);
      setProductList(result.data || []);
    } catch (err) {
      showNotification(err.message, "error");
    }
  };

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/v2/category-tag`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (!res.ok) throw new Error(res.status);
        const result = await res.json();
        setCategories(result.data.categories);
      } catch (err) {
        // console.error("Gagal memuat kategori:", err);
        showNotification(err.message, "error");
        window.location.href = "/login";
      }
    };

    fetchCategories();
    fetchProducts();
  }, []);

  const fetchContent = async (targetPage = page) => {
    try {
      // Set loading state berdasarkan apakah ini perubahan halaman atau tidak
      if (targetPage === page && page === 1) {
        setLoading(true);
      } else {
        setPaginationLoading(true);
      }

      const res = await fetch(
        `${API_BASE_URL}/api/v2/content-manage?search=${searchTerm}&category=${filterCategory}&price=${filterPrice}&page=${targetPage}&per_page=${perPage}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!res.ok) throw new Error(res.status);

      const result = await res.json();

      const data = result.data;
      // Update state dengan data dari response Laravel pagination
      setContentList(data.data);
      setTotalPages(data.last_page);
      setTotalItems(data.total);
      setPage(data.current_page);
    } catch (err) {
      // console.error("Gagal memuat konten:", err);
      showNotification(err.message, "error");
    } finally {
      setLoading(false);
      setPaginationLoading(false);
    }
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages && newPage !== page) {
      fetchContent(newPage);
    }
  };

  const generatePaginationNumbers = () => {
    const current = page;
    const total = totalPages;
    const pages = [];

    if (total <= 7) {
      // Show all pages if 7 or fewer
      for (let i = 1; i <= total; i++) {
        pages.push(i);
      }
    } else {
      // Always show first page
      pages.push(1);

      if (current > 4) {
        pages.push("...");
      }

      // Show pages around current page
      const start = Math.max(2, current - 1);
      const end = Math.min(total - 1, current + 1);

      for (let i = start; i <= end; i++) {
        if (!pages.includes(i)) {
          pages.push(i);
        }
      }

      if (current < total - 3) {
        pages.push("...");
      }

      // Always show last page
      if (!pages.includes(total)) {
        pages.push(total);
      }
    }

    return pages;
  };

  // Effect untuk fetch data awal dan ketika filter berubah
  useEffect(() => {
    // Reset ke halaman 1 ketika filter berubah
    setPage(1);
    fetchContent(1);
  }, [searchTerm, filterCategory, filterPrice]);

  const toggleActive = async (id, currentStatus) => {
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/v2/content-manage/${id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ active: !currentStatus }),
        }
      );

      if (!res.ok) throw new Error("Gagal update status");

      setContentList((prev) =>
        prev.map((c) => (c.id === id ? { ...c, active: !currentStatus } : c))
      );
    } catch (err) {
      // console.error(err);
      // alert("Gagal mengubah status konten");
      showNotification("Gagal mengubah status konten", "error");
    }
  };

  const handleDelete = async () => {
    console.log(deleteTarget);
    if (!deleteTarget.id || !deleteTarget.type) return;

    const url =
      deleteTarget.type === "content"
        ? `${API_BASE_URL}/api/v2/content-manage/${deleteTarget.id}/destroy`
        : `${API_BASE_URL}/api/products/${deleteTarget.id}`;

    try {
      const res = await fetch(url, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Gagal menghapus");

      showNotification(
        data.message || `${deleteTarget.type} berhasil dihapus`,
        "success"
      );

      // Refresh list
      if (deleteTarget.type === "content") fetchContent();
      else fetchProducts();

      setConfirmOpen(false);
      setDeleteTarget({ id: null, type: null });
    } catch (err) {
      showNotification(
        err.message || "Terjadi kesalahan saat menghapus",
        "error"
      );
      setConfirmOpen(false);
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

  const confirmDelete = (id, type) => {
    setDeleteTarget({ id, type });
    setConfirmOpen(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4 lg:p-6 scrollbar-hide">
      <div className="max-w-7xl mx-auto">
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6 mb-6">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-700 rounded-xl flex items-center justify-center">
              <Edit className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-blue-500 bg-clip-text text-transparent">
                Kelola Konten
              </h2>
              <p className="text-gray-600 text-sm">
                Manajemen dan monitoring konten digital Anda
              </p>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Cari konten berdasarkan judul..."
                className="w-full pl-11 pr-4 py-3 bg-white/80 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 shadow-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="flex flex-wrap gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <select
                  className="w-full pl-10 pr-8 py-3 bg-white/80 backdrop-blur-sm border border-gray-200 rounded-xl 
                            focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 
                            transition-all duration-200 shadow-sm appearance-none cursor-pointer"
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                >
                  <option value="all">Semua Kategori</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                  <svg
                    className="w-4 h-4 text-gray-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </div>
              </div>

              <div className="relative flex-1 min-w-[200px]">
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                  <svg
                    className="w-4 h-4 text-gray-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </div>
              </div>

              <div className="relative flex-1 min-w-[200px]">
                <select
                  className="w-full pl-10 pr-8 py-3 bg-white/80 backdrop-blur-sm border border-gray-200 rounded-xl 
                            focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 
                            transition-all duration-200 shadow-sm appearance-none cursor-pointer"
                  value={filterPrice}
                  onChange={(e) => setFilterPrice(e.target.value)}
                >
                  <option value="all">Semua Harga</option>
                  <option value="0">Gratis</option>
                  <option value="under-50000">Di bawah Rp 50.000</option>
                  <option value="50000-100000">Rp 50.000 - Rp 100.000</option>
                  <option value="above-100000">Di atas Rp 100.000</option>
                </select>
                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <div className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                  <svg
                    className="w-4 h-4 text-gray-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 overflow-hidden">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-16 space-y-4">
              <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-500 rounded-full animate-spin"></div>
              <p className="text-gray-600 font-medium">Memuat data konten...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200/50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Konten
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Kategori
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      <div className="flex items-center space-x-1">
                        <Download className="w-3 h-3" />
                        <span>Unduhan</span>
                      </div>
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Harga
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200/50">
                  {contentList.length > 0 ? (
                    contentList.map((item, index) => (
                      <tr
                        key={item.id}
                        className="hover:bg-blue-50/50 transition-all duration-200 group"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center space-x-4">
                            <div className="relative">
                              <img
                                className="h-14 w-14 rounded-xl object-cover shadow-md border border-gray-200/50"
                                src={item.image}
                                alt={item.title}
                                onError={(e) => {}}
                              />
                              <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                                <span className="text-white text-xs font-bold">
                                  {(page - 1) * perPage + index + 1}
                                </span>
                              </div>
                            </div>
                            <div className="max-w-xs">
                              <h3 className="text-sm font-semibold text-gray-900 group-hover:text-blue-600 transition-colors duration-200 line-clamp-2">
                                {item.title}
                              </h3>
                              <p className="text-xs text-gray-500 mt-1">
                                ID: {item.id}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center px-3 py-1 rounded-xl text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200/50">
                            {item.category}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center space-x-2">
                            <div className="w-8 h-8 bg-gradient-to-br from-emerald-100 to-emerald-200 rounded-lg flex items-center justify-center">
                              <Download className="w-4 h-4 text-emerald-600" />
                            </div>
                            <span className="text-sm font-semibold text-gray-900">
                              {item.downloads?.toLocaleString() || 0}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm font-semibold">
                            {formatPrice(item.price)}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <button
                            onClick={() => toggleActive(item.id, item.active)}
                            className="group/toggle focus:outline-none"
                          >
                            <div
                              className={`flex items-center space-x-2 px-3 py-2 rounded-xl transition-all duration-200 ${
                                item.active
                                  ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                                  : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                              }`}
                            >
                              {item.active ? (
                                <>
                                  <Eye className="h-4 w-4" />
                                  <span className="text-xs font-medium">
                                    Aktif
                                  </span>
                                </>
                              ) : (
                                <>
                                  <EyeOff className="h-4 w-4" />
                                  <span className="text-xs font-medium">
                                    Nonaktif
                                  </span>
                                </>
                              )}
                            </div>
                          </button>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center space-x-2">
                            <button
                              className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-all duration-200 hover:scale-110"
                              onClick={() => navigate(`/edit/${item.id}`)}
                              title="Edit Konten"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button
                              className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-all duration-200 hover:scale-110"
                              onClick={() => confirmDelete({id:item.id, type:"content"})}
                              title="Hapus Konten"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="text-center px-6 py-16">
                        <div className="flex flex-col items-center space-y-4">
                          <div className="w-16 h-16 bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl flex items-center justify-center">
                            <Search className="w-8 h-8 text-gray-400" />
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-gray-700 mb-2">
                              Tidak ada konten ditemukan
                            </h3>
                            <p className="text-sm text-gray-500 max-w-md">
                              Coba ubah filter pencarian atau buat konten baru
                              untuk memulai.
                            </p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Section Produk/Layanan */}
        {productList.length > 0 && (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 mt-8 overflow-hidden">
            <h3 className="text-lg font-bold text-gray-800 px-6 pt-6">
              Produk / Layanan
            </h3>

            <div className="overflow-x-auto mt-4">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200/50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Produk
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Kategori
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Harga
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Stok
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                      Aksi
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-200/50">
                  {productList.length > 0 ? (
                    productList.map((item, index) => (
                      <tr
                        key={item.id}
                        className="hover:bg-blue-50/50 transition-all duration-200 group"
                      >
                        {/* Kolom gambar + nama */}
                        <td className="px-6 py-4">
                          <div className="flex items-center space-x-4">
                            <div className="relative">
                              <img
                                className="h-14 w-14 rounded-xl object-cover shadow-md border border-gray-200/50"
                                src={`${API_BASE_URL}/${item.thumbnail}`}
                                alt={item.name}
                                onError={(e) => {}}
                              />
                              <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                                <span className="text-white text-xs font-bold">
                                  {index + 1}
                                </span>
                              </div>
                            </div>
                            <div className="max-w-xs">
                              <h3 className="text-sm font-semibold text-gray-900 group-hover:text-blue-600 transition-colors duration-200 line-clamp-2">
                                {item.name}
                              </h3>
                              <p className="text-xs text-gray-500 mt-1">
                                ID: {item.id}
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* Kategori */}
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center px-3 py-1 rounded-xl text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200/50">
                            {item.category_id}
                          </span>
                        </td>

                        {/* Harga */}
                        <td className="px-6 py-4">
                          <div className="text-sm font-semibold">
                            {item.price
                              ? new Intl.NumberFormat("id-ID", {
                                  style: "currency",
                                  currency: "IDR",
                                  minimumFractionDigits: 0,
                                }).format(item.price)
                              : "Gratis"}
                          </div>
                        </td>

                        {/* Stok */}
                        <td className="px-6 py-4 text-sm text-gray-700">
                          {item.stock ?? "-"}
                        </td>

                        {/* Status */}
                        <td className="px-6 py-4">
                          <button
                            onClick={() =>
                              toggleActive(item.id, item.status === "active")
                            }
                            className="group/toggle focus:outline-none"
                          >
                            <div
                              className={`flex items-center space-x-2 px-3 py-2 rounded-xl transition-all duration-200 ${
                                item.status === "active"
                                  ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                                  : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                              }`}
                            >
                              {item.status === "active" ? (
                                <>
                                  <Eye className="h-4 w-4" />
                                  <span className="text-xs font-medium">
                                    Aktif
                                  </span>
                                </>
                              ) : (
                                <>
                                  <EyeOff className="h-4 w-4" />
                                  <span className="text-xs font-medium">
                                    Nonaktif
                                  </span>
                                </>
                              )}
                            </div>
                          </button>
                        </td>

                        {/* Aksi */}
                        <td className="px-6 py-4">
                          <div className="flex items-center space-x-2">
                            <button
                              className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-all duration-200 hover:scale-110"
                              onClick={() =>
                                navigate(`/productedit/${item.id}`)
                              }
                              title="Edit Produk"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button
                              className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-all duration-200 hover:scale-110"
                              onClick={() => {
                                setDeleteTarget({id:item.id, type:"product"});
                                setConfirmOpen(true);
                              }}
                              title="Hapus Produk"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="text-center px-6 py-16">
                        <div className="flex flex-col items-center space-y-4">
                          <div className="w-16 h-16 bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl flex items-center justify-center">
                            <Search className="w-8 h-8 text-gray-400" />
                          </div>
                          <div>
                            <h3 className="text-lg font-semibold text-gray-700 mb-2">
                              Tidak ada produk ditemukan
                            </h3>
                            <p className="text-sm text-gray-500 max-w-md">
                              Coba tambahkan produk baru atau periksa koneksi
                              API.
                            </p>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {totalPages > 1 && (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6">
            <div className="flex items-center justify-center space-x-1">
              {/* Previous Button */}
              <button
                disabled={page === 1 || paginationLoading}
                onClick={() => handlePageChange(page - 1)}
                className="flex items-center space-x-1 px-3 py-2 rounded-xl bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-medium text-sm"
              >
                <ChevronLeft className="w-4 h-4" />
                <span className="hidden sm:inline">Sebelumnya</span>
              </button>

              <div className="flex items-center space-x-1 mx-2">
                {generatePaginationNumbers().map((pageNum, index) => (
                  <div key={index}>
                    {pageNum === "..." ? (
                      <span className="px-3 py-2 text-gray-400 text-sm">
                        ...
                      </span>
                    ) : (
                      <button
                        onClick={() => handlePageChange(pageNum)}
                        disabled={paginationLoading}
                        className={`px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200 min-w-[40px] ${
                          page === pageNum
                            ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg"
                            : "bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300"
                        } disabled:opacity-50 disabled:cursor-not-allowed`}
                      >
                        {pageNum}
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <button
                disabled={page === totalPages || paginationLoading}
                onClick={() => handlePageChange(page + 1)}
                className="flex items-center space-x-1 px-3 py-2 rounded-xl bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-medium text-sm"
              >
                <span className="hidden sm:inline">Selanjutnya</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 text-center">
              <p className="text-sm text-gray-500">
                Menampilkan{" "}
                <span className="font-medium text-gray-700">
                  {(page - 1) * perPage + 1}
                </span>{" "}
                sampai{" "}
                <span className="font-medium text-gray-700">
                  {Math.min(page * perPage, totalItems)}
                </span>{" "}
                dari{" "}
                <span className="font-medium text-gray-700">{totalItems}</span>{" "}
                total konten
              </p>
            </div>

            {totalPages > 10 && (
              <div className="mt-4 flex items-center justify-center space-x-2">
                <span className="text-sm text-gray-500">
                  Lompat ke halaman:
                </span>
                <input
                  type="number"
                  min="1"
                  max={totalPages}
                  placeholder={page.toString()}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      const value = parseInt(e.target.value);
                      if (value >= 1 && value <= totalPages) {
                        handlePageChange(value);
                        e.target.value = "";
                      }
                    }
                  }}
                  className="w-16 px-2 py-1 text-center border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500"
                />
              </div>
            )}
          </div>
        )}

        {contentList.length > 0 && !loading && (
          <div className="mt-6 bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-blue-200 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <Edit className="w-6 h-6 text-blue-600" />
                </div>
                <div className="text-2xl font-bold text-gray-900">
                  {totalItems}
                </div>
                <div className="text-sm text-gray-600">Total Konten</div>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-emerald-100 to-emerald-200 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <Eye className="w-6 h-6 text-emerald-600" />
                </div>
                <div className="text-2xl font-bold text-gray-900">
                  {contentList.filter((item) => item.active).length}
                </div>
                <div className="text-sm text-gray-600">
                  Konten Aktif (Halaman Ini)
                </div>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-100 to-purple-200 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <Download className="w-6 h-6 text-purple-600" />
                </div>
                <div className="text-2xl font-bold text-gray-900">
                  {contentList
                    .reduce((sum, item) => sum + (item.downloads || 0), 0)
                    .toLocaleString()}
                </div>
                <div className="text-sm text-gray-600">
                  Total Unduhan (Halaman Ini)
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {confirmOpen && (
        <ConfirmModal
          isOpen={confirmOpen}
          onClose={() => setConfirmOpen(false)}
          message={`Yakin ingin menghapus ${
            deleteTarget.type === "content" ? "konten" : "produk"
          } ini?`}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
};

export default ContentManage;
