import React, { useEffect, useState } from "react";
import {
  CreditCard,
  Search,
  Filter,
  Calendar,
  TrendingUp,
  DollarSign,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Download,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useNotification } from "@/components/Notification";

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [totalAmount, setTotalAmount] = useState(0);
  const API_BASE_URL = import.meta.env.VITE_APP_API_BASE_URL;

  const { showNotification } = useNotification();

  const [page, setPage] = useState(1);
  const [perPage] = useState(10);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [paginationLoading, setPaginationLoading] = useState(false);
  const [transactionType, setTransactionType] = useState("digital");

  const fetchTransactions = async (currentPage = 1) => {
    try {
      if (currentPage === 1) {
        setLoading(true); // kalau pertama kali load
      } else {
        setPaginationLoading(true); // kalau navigasi page
      }
      const res = await fetch(
        `${API_BASE_URL}/api/v2/transactions?page=${currentPage}&perPage=${perPage}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
          },
        }
      );

      if (!res.ok) throw new Error("Gagal mengambil data transaksi");

      const result = await res.json();
      const data = result.data;
      // console.log(data);
      setTransactions(data.data || []);
      setTotalItems(data.total || 0);
      setTotalPages(data.last_page || 1);
      setTotalAmount(data.totalSettlement || 0);
      setPage(currentPage);
    } catch (err) {
      showNotification(err.message, "error");
    } finally {
      setLoading(false);
      setPaginationLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions(page);
  }, [page]);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages && !paginationLoading) {
      fetchTransactions(newPage);
    }
  };

  const generatePaginationNumbers = () => {
    const delta = 2;
    const range = [];
    for (
      let i = Math.max(2, page - delta);
      i <= Math.min(totalPages - 1, page + delta);
      i++
    ) {
      range.push(i);
    }

    if (page - delta > 2) range.unshift("...");
    if (page + delta < totalPages - 1) range.push("...");

    range.unshift(1);
    if (totalPages > 1) range.push(totalPages);

    return range;
  };

  useEffect(() => {
    let filtered = transactions;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(
        (tx) =>
          tx.content?.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          tx.id.toString().includes(searchTerm)
      );
    }

    // Filter by status
    if (statusFilter !== "all") {
      filtered = filtered.filter((tx) => tx.status === statusFilter);
    }

    // Filter by transaction type
    if (transactionType !== "all") {
      filtered = filtered.filter((tx) => tx.content?.type === transactionType);
    }

    // Sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "newest":
          return new Date(b.created_at) - new Date(a.created_at);
        case "oldest":
          return new Date(a.created_at) - new Date(b.created_at);
        case "amount_high":
          return (b.amount || 0) - (a.amount || 0);
        case "amount_low":
          return (a.amount || 0) - (b.amount || 0);
        default:
          return 0;
      }
    });

    setFilteredTransactions(filtered);
  }, [transactions, searchTerm, statusFilter, sortBy, transactionType]);

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case "settlement":
      case "capture":
        return <CheckCircle className="w-4 h-4 text-green-500" />; // sukses
      case "pending":
        return <Clock className="w-4 h-4 text-yellow-500" />; // menunggu
      case "deny":
      case "cancel":
      case "expire":
        return <XCircle className="w-4 h-4 text-red-500" />; // gagal
      default:
        return <AlertCircle className="w-4 h-4 text-gray-500" />; // unknown
    }
  };

  const getStatusBadge = (status) => {
    const baseClasses =
      "inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold";
    switch (status?.toLowerCase()) {
      case "completed":
      case "success":
        return `${baseClasses} bg-green-100 text-green-800`;
      case "pending":
        return `${baseClasses} bg-yellow-100 text-yellow-800`;
      case "failed":
      case "cancelled":
        return `${baseClasses} bg-red-100 text-red-800`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800`;
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount || 0);
  };

  const formatDate = (dateString) => {
    return new Intl.DateTimeFormat("id-ID", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(dateString));
  };

  const handleDownload = async (contentId, title) => {
    try {
      const token = localStorage.getItem("auth_token");
      const res = await fetch(
        `${API_BASE_URL}/api/content/${contentId}/download`,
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
      link.download = `${title || "file"}.zip`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      showNotification("Download dimulai...", "success");
    } catch (err) {
      console.error(err);
      // alert(err.message);
      showNotification(err.message || "Gagal mengunduh file", "error");
    }
  };

  const handleContinuePayment = async (transactionId) => {
    try {
      const token = localStorage.getItem("auth_token");
      const res = await fetch(
        `${API_BASE_URL}/api/v2/transactions/${transactionId}/pay`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!res.ok) throw new Error("Gagal mendapatkan snap token");

      const response = await res.json();
      const data = response.data;

      // Pastikan script Midtrans Snap sudah ada
      if (window.snap) {
        window.snap.pay(data.token, {
          onSuccess: function (result) {
            // console.log("success", result);
            showNotification(
              "Pembayaran berhasil! Silakan unduh file.",
              "success"
            );
            window.location.reload();
          },
          onPending: function (result) {
            // console.log("pending", result);
            showNotification("Menunggu pembayaran...", "warning");
            window.location.reload();
          },
          onError: function (result) {
            // console.log("error", result);
            // alert("Pembayaran gagal, coba lagi.");
            showNotification("Pembayaran gagal!", "error");
          },
          onClose: function () {
            // console.log("customer closed the popup without finishing the payment");
            showNotification("Pembayaran dibatalkan.", "warning");
          },
        });
      } else {
        // alert("Midtrans Snap belum dimuat");
        showNotification("Midtrans Snap belum dimuat", "error");
      }
    } catch (err) {
      console.error(err);
      // alert(err.message);
      showNotification(err.message || "Gagal memproses pembayaran", "error");
    }
  };

  // const totalAmount = transactions
  //   .filter(tx => tx.transaction_status === "settlement")
  //   .reduce((sum, tx) => sum + parseFloat(tx.gross_amount || 0), 0);
  const completedTransactions = transactions.filter(
    (tx) => tx.transaction_status?.toLowerCase() === "settlement"
  );
  const pendingTransactions = transactions.filter(
    (tx) => tx.transaction_status?.toLowerCase() === "pending"
  );
  const displayedTransactions = transactions.filter(
    (tx) => tx.content?.type === transactionType
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4 lg:p-6 flex items-center justify-center scrollbar-hide">
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-8">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin"></div>
            <span className="text-gray-700 font-medium">
              Memuat data transaksi...
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4 lg:p-6">
      <div className="w-full max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6 mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-700 rounded-xl flex items-center justify-center">
              <CreditCard className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-blue-500 bg-clip-text text-transparent">
                Riwayat Transaksi
              </h1>
              <p className="text-gray-600 text-sm">
                Kelola dan pantau semua transaksi Anda
              </p>
            </div>
          </div>
        </div>

        <div className="flex space-x-4 mb-6">
          <button
            type="button"
            onClick={() => setTransactionType("digital")}
            className={`px-6 py-2 rounded-xl font-medium shadow-sm transition-all duration-100 ${
              transactionType === "digital"
                ? "bg-blue-500 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            Digital
          </button>

          <button
            type="button"
            onClick={() => setTransactionType("product")}
            className={`px-4 py-2 rounded-xl font-medium shadow-sm transition-all duration-200 ${
              transactionType === "product"
                ? "bg-blue-500 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            Product
          </button>
        </div>
        {transactionType === "digital" ? (
          <div>
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-green-100 to-emerald-100 rounded-xl flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Total Pengeluaran</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {formatCurrency(totalAmount)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-xl flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Transaksi Selesai</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {completedTransactions.length}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-yellow-100 to-orange-100 rounded-xl flex items-center justify-center">
                    <Clock className="w-6 h-6 text-yellow-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Transaksi Pending</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {pendingTransactions.length}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Filters and Search */}
            {/* <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6 mb-6">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Cari berdasarkan ID atau judul konten..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 shadow-sm"
              />
            </div>

            <div className="relative">
              <Filter className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="pl-10 pr-8 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 shadow-sm appearance-none"
              >
                <option value="all">Semua Status</option>
                <option value="completed">Selesai</option>
                <option value="success">Berhasil</option>
                <option value="pending">Pending</option>
                <option value="failed">Gagal</option>
                <option value="cancelled">Dibatalkan</option>
              </select>
            </div>

            <div className="relative">
              <Calendar className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="pl-10 pr-8 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 shadow-sm appearance-none"
              >
                <option value="newest">Terbaru</option>
                <option value="oldest">Terlama</option>
                <option value="amount_high">Nominal Tertinggi</option>
                <option value="amount_low">Nominal Terendah</option>
              </select>
            </div>
          </div>
        </div> */}

            {/* Transactions Table */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 overflow-hidden">
              {filteredTransactions.length === 0 ? (
                <div className="text-center py-16">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FileText className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    {transactions.length === 0
                      ? "Belum Ada Transaksi"
                      : "Tidak Ada Hasil"}
                  </h3>
                  <p className="text-gray-600">
                    {transactions.length === 0
                      ? "Transaksi Anda akan muncul di sini setelah ada pembelian konten."
                      : "Coba ubah filter atau kata kunci pencarian Anda."}
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gradient-to-r from-gray-50 to-gray-100 border-b border-gray-200">
                        <th className="text-left py-4 px-6 font-semibold text-gray-700">
                          No
                        </th>
                        <th className="text-left py-4 px-6 font-semibold text-gray-700">
                          Konten
                        </th>
                        <th className="text-left py-4 px-6 font-semibold text-gray-700">
                          Status
                        </th>
                        <th className="text-left py-4 px-6 font-semibold text-gray-700">
                          Nominal
                        </th>
                        <th className="text-left py-4 px-6 font-semibold text-gray-700">
                          Tanggal
                        </th>
                        <th className="text-left py-4 px-6 font-semibold text-gray-700">
                          Aksi
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredTransactions.map((tx, index) => (
                        <tr
                          key={tx.id}
                          className={`border-b border-gray-100 hover:bg-gray-50/50 transition-colors duration-200 ${
                            index % 2 === 0 ? "bg-white/50" : "bg-gray-50/30"
                          }`}
                        >
                          <td className="py-4 px-6">
                            <div className="flex items-center space-x-2">
                              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                              <span className="font-mono text-sm font-medium text-gray-900">
                                {index + 1}
                              </span>
                            </div>
                          </td>

                          <td className="py-4 px-6">
                            <div className="flex items-center space-x-3">
                              <div className="w-10 h-10 rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center">
                                {tx.content?.thumbnail_path ? (
                                  <img
                                    src={`${API_BASE_URL}/content/${tx.content.thumbnail_path}`}
                                    alt={tx.content.title}
                                    className="w-auto h-auto object-cover"
                                  />
                                ) : (
                                  <FileText className="w-5 h-5 text-gray-400" />
                                )}
                              </div>
                              <div>
                                <p className="font-medium text-gray-900 line-clamp-1">
                                  {tx.content?.title || "Konten tidak tersedia"}
                                </p>
                              </div>
                            </div>
                          </td>

                          <td className="py-4 px-6">
                            <div className="flex items-center space-x-2">
                              {getStatusIcon(tx.transaction_status)}
                              <span
                                className={getStatusBadge(
                                  tx.transaction_status
                                )}
                              >
                                {tx.transaction_status || "Unknown"}
                              </span>
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex items-center space-x-2">
                              <DollarSign className="w-4 h-4 text-green-600" />
                              <span className="font-semibold text-gray-900">
                                {formatCurrency(tx.gross_amount)}
                              </span>
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex items-center space-x-2">
                              <Calendar className="w-4 h-4 text-gray-400" />
                              <span className="text-sm text-gray-600">
                                {formatDate(tx.created_at)}
                              </span>
                            </div>
                          </td>
                          <td className="py-4 px-6">
                            {["settlement", "capture"].includes(
                              tx.transaction_status?.toLowerCase()
                            ) && (
                              <button
                                onClick={() =>
                                  handleDownload(
                                    tx.content_id,
                                    tx.content?.title
                                  )
                                }
                                className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                              >
                                <Download className="w-4 h-4" />
                                Unduh
                              </button>
                            )}

                            {tx.transaction_status?.toLowerCase() ===
                              "pending" && (
                              <button
                                onClick={() => handleContinuePayment(tx.id)}
                                className="flex items-center gap-2 px-3 py-1.5 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition"
                              >
                                <CreditCard className="w-4 h-4" />
                                Bayar Sekarang
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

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
                    total transaksi
                  </p>
                </div>

                {/* Quick Jump */}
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
                          const value = parseInt(e.currentTarget.value);
                          if (value >= 1 && value <= totalPages) {
                            handlePageChange(value);
                            e.currentTarget.value = "";
                          }
                        }
                      }}
                      className="w-16 px-2 py-1 text-center border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500"
                    />
                  </div>
                )}
              </div>
            )}

            {/* Results Info */}
            {filteredTransactions.length > 0 && (
              <div className="mt-4 text-center text-sm text-gray-600">
                Menampilkan {filteredTransactions.length} dari{" "}
                {transactions.length} transaksi
              </div>
            )}
          </div>
        ) : (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-br from-green-100 to-emerald-100 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Pengeluaran</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(totalAmount)}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Transactions;
