import { useEffect, useState } from "react";
import {
  Search,
  Filter,
  Package,
  Sparkles,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import AnalyticsCards from "@/components/AnalyticsCards";
import ProductFeed from "@/components/ProductFeed";
import { useNotification } from "@/components/Notification";
import { useLocation, useParams } from "react-router-dom";

export function Dashboard({ sidebarOpen = true, isMobile = false }) {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  // const [selectedCategory, setSelectedCategory] = useState("all");

  const { slug } = useParams();
  const location = useLocation();
  const query = new URLSearchParams(location.search);
  const selectedCategory = slug || "all";

  const [selectedPrice, setSelectedPrice] = useState("all");
  const [debounceTimer, setDebounceTimer] = useState(null);
  const API_BASE_URL = import.meta.env.VITE_APP_API_BASE_URL;
  const token = localStorage.getItem("auth_token");
  const [userRole, setUserRole] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [perPage] = useState(12);
  const [paginationLoading, setPaginationLoading] = useState(false);
  const { showNotification } = useNotification();

  // Fetch products with filters - kirim ke backend
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        // Only show main loading on first load or filter changes, not pagination
        if (page === 1) {
          setIsLoading(true);
        } else {
          setPaginationLoading(true);
        }

        const params = new URLSearchParams();
        if (selectedCategory !== "all")
          params.append("category", selectedCategory);
        if (searchQuery.trim() !== "")
          params.append("search", searchQuery.trim());
        if (selectedPrice !== "all") params.append("price", selectedPrice);
        params.append("page", page);
        params.append("per_page", perPage);

        const url = `${API_BASE_URL}/api/v2/dashboard/products?${params.toString()}`;

        const response = await fetch(url, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        if (!response.ok)
          throw new Error(`HTTP error! status: ${response.status}`);

        const result = await response.json();

        const paginated = result.data;

        setProducts(paginated.items);
        setFilteredProducts(paginated.items);
        setTotalPages(paginated.last_page);
        setTotalItems(paginated.total);

        // Scroll to top when changing pages
        if (page > 1) {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      } catch (err) {
        // console.error("Error fetching products:", err);
        showNotification(err.message, "error");
        setProducts([]);
        setFilteredProducts([]);
        setTotalPages(1);
        setTotalItems(0);
      } finally {
        setIsLoading(false);
        setPaginationLoading(false);
      }
    };
    fetchProducts();
  }, [
    API_BASE_URL,
    selectedCategory,
    searchQuery,
    selectedPrice,
    page,
    perPage,
    token,
  ]);

  // Reset page to 1 when filters change
  useEffect(() => {
    setPage(1);
  }, [selectedCategory, searchQuery, selectedPrice]);

  // useEffect(() => {
  //   const userData = JSON.parse(localStorage.getItem("user_data"));
  //   setUserRole(userData?.role || "user");
  // }, []);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/v2/profile`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
      },
    })
      .then((res) => res.json())
      .then((result) => {
        const userData = result.data;
        // console.log("Profile data:", data);
        setUserRole(userData?.role || "guest");
      })
      .catch((err) => {
        console.error("Error fetch profile:", err);
        setProfile(null);
      });
  }, []);

  // Generate pagination numbers with ellipsis
  const generatePaginationNumbers = () => {
    const delta = 2; // Number of pages to show on each side of current page
    const range = [];
    const rangeWithDots = [];

    for (
      let i = Math.max(2, page - delta);
      i <= Math.min(totalPages - 1, page + delta);
      i++
    ) {
      range.push(i);
    }

    if (page - delta > 2) {
      rangeWithDots.push(1, "...");
    } else {
      rangeWithDots.push(1);
    }

    rangeWithDots.push(...range);

    if (page + delta < totalPages - 1) {
      rangeWithDots.push("...", totalPages);
    } else if (totalPages > 1) {
      rangeWithDots.push(totalPages);
    }

    return rangeWithDots;
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages && newPage !== page) {
      setPage(newPage);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4 lg:p-6 space-y-6 scrollbar-hide">
      {userRole === "admin" ? <AnalyticsCards /> : null}

      <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6">
        <div className="flex items-center space-x-4 mb-6">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-700 rounded-xl flex items-center justify-center shadow-lg">
            <Package className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1">
            <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 to-blue-500 bg-clip-text text-transparent">
              Jelajahi Konten
            </h1>
            <p className="text-gray-600 text-sm mt-1">
              Temukan inspirasi dari ribuan karya digital berkualitas
            </p>
          </div>
          <div className="hidden sm:flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-blue-500" />
            <span className="text-sm font-medium text-gray-600">
              {totalItems} konten tersedia
            </span>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Cari produk atau tag..."
              value={searchQuery}
              onChange={(e) => {
                const value = e.target.value;
                setSearchQuery(value);

                if (debounceTimer) {
                  clearTimeout(debounceTimer);
                }

                const newTimer = setTimeout(() => {}, 500);
                setDebounceTimer(newTimer);
              }}
              className="w-full pl-12 pr-4 py-3 bg-white/80 border border-gray-200/50 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all duration-200 text-sm font-medium placeholder-gray-400"
            />
            {searchQuery && (
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse"></div>
              </div>
            )}
          </div>

          <div className="relative min-w-[200px]">
            <Filter className="absolute left-4 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <select
              value={selectedPrice}
              onChange={(e) => setSelectedPrice(e.target.value)}
              className="w-full pl-11 pr-8 py-3 bg-white/80 backdrop-blur-sm border border-gray-200/50 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 outline-none transition-all duration-200 text-sm font-medium appearance-none cursor-pointer"
            >
              <option value="all">Semua Harga</option>
              <option value="0">Gratis</option>
              <option value="under-50000">Di bawah 50K</option>
              <option value="50000-100000">50K - 100K</option>
              <option value="above-100000">Di atas 100K</option>
            </select>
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

          {/* Filter Status Indicator */}
          {(searchQuery || selectedPrice !== "all") && (
            <div className="flex items-center space-x-2">
              <div className="px-3 py-1.5 bg-gradient-to-r from-blue-500/10 to-purple-600/10 rounded-xl border border-blue-200/50">
                <span className="text-xs font-semibold text-blue-600">
                  Filter aktif
                </span>
              </div>
              <button
                onClick={() => {
                  setSearchQuery("");
                  setSelectedPrice("all");
                }}
                className="px-3 py-1.5 text-xs text-gray-500 hover:text-gray-700 hover:bg-gray-100/50 rounded-xl transition-colors duration-200"
              >
                Reset
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Content Section */}
      {isLoading ? (
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-12">
          <div className="flex flex-col items-center justify-center space-y-4">
            <div className="relative">
              <div className="animate-spin rounded-full h-12 w-12 border-2 border-gray-200"></div>
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-blue-500 absolute top-0 left-0"></div>
            </div>
            <div className="text-center">
              <p className="text-gray-600 font-medium">Memuat konten...</p>
              <p className="text-gray-400 text-sm mt-1">
                Sedang mengambil data terbaru
              </p>
            </div>
          </div>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-12">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl mx-auto flex items-center justify-center">
              <Search className="w-8 h-8 text-gray-400" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl font-semibold text-gray-800">
                Tidak ada konten ditemukan
              </h3>
              <p className="text-gray-600">
                Coba ubah kata kunci pencarian atau filter harga
              </p>
              <div className="pt-2">
                <button
                  onClick={() => {
                    setSearchQuery("");
                    setSelectedPrice("all");
                  }}
                  className="text-blue-600 hover:text-blue-700 font-medium text-sm hover:underline transition-colors duration-200"
                >
                  Hapus semua filter
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Results Summary */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {/* <h2 className="text-lg font-semibold text-gray-800">
                Menampilkan {((page - 1) * perPage) + 1}-{Math.min(page * perPage, totalItems)} dari {totalItems} konten
              </h2> */}
              {(searchQuery || selectedPrice !== "all") && (
                <div className="px-3 py-1 bg-blue-50 rounded-full">
                  <span className="text-xs text-blue-600 font-medium">
                    Terfilter
                  </span>
                </div>
              )}
            </div>

            <div className="hidden sm:flex items-center space-x-2 text-sm text-gray-500">
              <span>
                Halaman {page} dari {totalPages}
              </span>
            </div>
          </div>

          {/* Product Feed with Loading Overlay */}
          <div className="relative">
            <ProductFeed
              products={filteredProducts}
              sidebarOpen={sidebarOpen}
              isMobile={isMobile}
            />

            {/* Pagination Loading Overlay */}
            {paginationLoading && (
              <div className="absolute inset-0 bg-white/50 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                <div className="flex items-center space-x-3 bg-white px-6 py-3 rounded-xl shadow-lg border border-gray-200/50">
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-gray-200 border-t-blue-500"></div>
                  <span className="text-gray-600 font-medium">
                    Memuat halaman {page}...
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Enhanced Pagination */}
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

                {/* Page Numbers */}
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

                {/* Next Button */}
                <button
                  disabled={page === totalPages || paginationLoading}
                  onClick={() => handlePageChange(page + 1)}
                  className="flex items-center space-x-1 px-3 py-2 rounded-xl bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 hover:border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-medium text-sm"
                >
                  <span className="hidden sm:inline">Selanjutnya</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Pagination Info */}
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
                  <span className="font-medium text-gray-700">
                    {totalItems}
                  </span>{" "}
                  total konten
                </p>
              </div>

              {/* Quick Jump (for large datasets) */}
              {totalPages > 10 && (
                <div className="mt-4 flex items-center justify-center space-x-2">
                  <span className="text-sm text-gray-500">
                    Lompat ke halaman:
                  </span>
                  <input
                    type="number"
                    min="1"
                    max={totalPages}
                    value=""
                    placeholder={page.toString()}
                    onChange={(e) => {
                      const value = parseInt(e.target.value);
                      if (value >= 1 && value <= totalPages) {
                        handlePageChange(value);
                        e.target.value = "";
                      }
                    }}
                    className="w-16 px-2 py-1 text-center border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500"
                  />
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default Dashboard;
