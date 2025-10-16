import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { UploadCloud, X } from "lucide-react";

function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_APP_API_BASE_URL;

  const [formData, setFormData] = useState({
    name: "",
    category_id: "",
    price: "0",
    description: "",
    stock: "",
    weight: "",
    status: "1",
    is_custom: "0",
  });

  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // 🔹 Ambil data produk untuk diedit
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/products/${id}`, {
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
          },
        });

        const result = await res.json();
        if (res.ok) {
          const p = result.data;
          setFormData({
            name: p.name || "",
            category_id: p.category_id?.toString() || "",
            price: p.price?.toString() || "0",
            description: p.description || "",
            stock: p.stock,
            weight: p.weight,
            status: p.status?.toString() || "1",
            is_custom: p.is_custom ? "1" : "0",
          });
        } else {
          setError(result.message || "Gagal memuat data produk");
        }
      } catch (err) {
        setError("Terjadi kesalahan saat memuat data produk");
      }
    };

    const fetchCategories = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/categories`, {
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
          },
        });
        const result = await res.json();
        if (res.ok) setCategories(result.data || []);
      } catch {
        console.warn("Gagal memuat kategori");
      }
    };

    fetchProduct();
    fetchCategories();
  }, [id, API_BASE_URL]);

  // 🔹 Update state ketika form diubah
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // 🔹 Submit edit produk
  const handleSubmitEdit = async () => {
    try {
      setIsLoading(true);
      setError("");

      // 🔹 Buat FormData
      const fd = new FormData();
      fd.append("_method", "PUT");
      fd.append("name", formData.name);
      fd.append("price", formData.price);
      fd.append("category_id", formData.category_id);
      fd.append("description", formData.description);
      fd.append("stock", formData.stock || 0);
      fd.append("weight", formData.weight || 0);
      fd.append("status", formData.status || "1");
      fd.append("is_custom", formData.is_custom || "0");

      // 🔹 Debug: tampilkan semua data FormData
      console.log("FormData yang dikirim:");
      for (let pair of fd.entries()) {
        console.log(pair[0], ":", pair[1]);
      }

      // 🔹 Kirim ke backend
      const response = await fetch(`${API_BASE_URL}/api/products/${id}`, {
        method: "POST",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
        },
        body: fd,
      });

      const result = await response.json();

      if (!response.ok)
        throw new Error(result.message || "Gagal memperbarui produk");

      alert("Produk berhasil diperbarui!");
      navigate("/manage"); // arahkan kembali ke halaman daftar
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6 sm:p-10">
      <div className="max-w-3xl mx-auto bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Edit Produk</h1>

        {error && (
          <div className="mb-6 p-4 bg-gradient-to-r from-red-50 to-red-100 border border-red-200 text-red-700 rounded-xl flex items-center space-x-3">
            <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center flex-shrink-0">
              <X className="w-4 h-4 text-white" />
            </div>
            <p className="font-medium">{error}</p>
          </div>
        )}

        <div className="space-y-6">
          {/* Nama Produk */}
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-3">
              Nama Produk <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 shadow-sm"
              placeholder="Masukkan nama produk..."
              required
            />
          </div>

          {/* Kategori dan Harga */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-3">
                Kategori
              </label>
              <select
                name="category_id"
                value={formData.category_id}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 shadow-sm"
              >
                <option value="">Pilih kategori</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-3">
                Harga (Rp)
              </label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 shadow-sm"
              />
            </div>
          </div>

          {/* Deskripsi */}
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-3">
              Deskripsi
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={4}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 shadow-sm resize-none"
              placeholder="Tulis deskripsi produk..."
            />
          </div>

          {/* Stok & Berat */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-3">
                Stok
              </label>
              <input
                type="number"
                name="stock"
                value={formData.stock}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 shadow-sm"
                placeholder="Masukkan jumlah stok..."
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-3">
                Berat (kg)
              </label>
              <input
                type="number"
                name="weight"
                step="0.01"
                value={formData.weight}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 shadow-sm"
                placeholder="Masukkan berat produk..."
              />
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-3">
              Status
            </label>
            <select
              name="status"
              value={formData.status}
              onChange={handleInputChange}
              className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 shadow-sm"
            >
              <option value="1">Aktif</option>
              <option value="0">Nonaktif</option>
            </select>
          </div>

          {/* Custom */}
          <div>
            <label className="block text-sm font-semibold text-gray-800 mb-3">
              Apakah Produk Bisa Dicustom?
            </label>
            <div className="flex items-center space-x-6">
              <label className="flex items-center space-x-2">
                <input
                  type="radio"
                  name="is_custom"
                  value="1"
                  checked={formData.is_custom === "1"}
                  onChange={handleInputChange}
                  className="text-blue-600 focus:ring-blue-500"
                />
                <span className="text-gray-700 text-sm">Ya, bisa dicustom</span>
              </label>

              <label className="flex items-center space-x-2">
                <input
                  type="radio"
                  name="is_custom"
                  value="0"
                  checked={formData.is_custom === "0"}
                  onChange={handleInputChange}
                  className="text-blue-600 focus:ring-blue-500"
                />
                <span className="text-gray-700 text-sm">
                  Tidak bisa dicustom
                </span>
              </label>
            </div>
          </div>

          {/* Tombol Simpan */}
          <div className="flex justify-end pt-4">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-6 py-3 text-gray-700 bg-gray-100 hover:bg-gray-200 font-semibold rounded-xl transition-all duration-200 shadow-sm hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              disabled={isLoading}
            >
              <X className="w-4 h-4" />
              <span>Batal</span>
            </button>
            <button
              onClick={handleSubmitEdit}
              disabled={isLoading}
              className="px-8 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 flex items-center space-x-2"
            >
              {isLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>Menyimpan...</span>
                </>
              ) : (
                <>
                  <UploadCloud className="w-4 h-4" />
                  <span>Simpan Perubahan</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EditProduct;
