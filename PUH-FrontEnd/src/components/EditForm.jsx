import { Edit3, Save, X, Tag, ArrowLeft } from "lucide-react";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useNotification } from "@/components/Notification";

export const EditForm = ({ contentId, onSuccess }) => {
  const [error, setError] = useState("");
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const navigate = useNavigate();
  const token = localStorage.getItem("auth_token");
  const API_BASE_URL = import.meta.env.VITE_APP_API_BASE_URL;

  const { showNotification } = useNotification();

  const [formData, setFormData] = useState({
    title: "",
    category_id: "",
    price: "",
    description: "",
    tags: "",
  });

  // Ambil detail konten
  useEffect(() => {
    if (!contentId) return;

    const token = localStorage.getItem("auth_token");
    // if (!token) return;

    setInitialLoading(true);
    fetch(`${API_BASE_URL}/api/v2/content-manage/${contentId}/edit`, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((res) => {
        const content = res.data;
        // console.log(content);
        setFormData({
          title: content.title || "",
          category_id: content.category_id || "",
          price: content.price || "",
          description: content.description || "",
          tags: content.tags ? content.tags.join(", ") : "",
        });
      })
      .catch((err) => {
        // console.error("Error fetching content:", err);
        showNotification(err.message, "error");
        setError("Gagal memuat data konten");
      })
      .finally(() => setInitialLoading(false));
  }, [contentId]);

  // Ambil kategori
  useEffect(() => {
    // if (!token) return;

    fetch(`${API_BASE_URL}/api/v2/category-tag`, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((result) => {
        setCategories(result.data.categories);
      })
      .catch((err) => console.error("Error fetching categories:", err));
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name === "price") {
      const val = parseInt(value) || 0;

      if (val !== 0 && val < 1000) {
        setFormData((prev) => ({ ...prev, [name]: 1000 }));
      } else {
        setFormData((prev) => ({ ...prev, [name]: val }));
      }
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    setError("");

    try {
      if (!formData.title.trim()) throw new Error("Judul wajib diisi");
      if (!formData.price || formData.price < 0)
        throw new Error("Harga tidak valid");

      // if (!token)
      //   throw new Error("Token tidak ditemukan. Silakan login kembali.");

      const payload = {
        title: formData.title,
        price: formData.price,
        is_premium: formData.price > 0 ? 1 : 0,
        category_id: formData.category_id,
        description: formData.description,
        tags: formData.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
      };

      const response = await fetch(
        `${API_BASE_URL}/api/v2/content-manage/${contentId}/update`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Gagal update konten");
      }

      const result = await response.json();
      // alert("Konten berhasil diperbarui!");
      showNotification("Konten berhasil diperbarui.", "info");

      navigate(-1);

      if (onSuccess) onSuccess(result);
    } catch (err) {
      setError(err.message);
      console.error("Error updating content:", err);
    } finally {
      setIsLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4 lg:p-6 flex items-center justify-center">
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-8">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin"></div>
            <span className="text-gray-700 font-medium">
              Memuat data konten...
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4 lg:p-6 scrollbar-hide">
      <div className="w-full max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                <Edit3 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Edit Konten
                </h2>
                <p className="text-gray-600 text-sm">
                  Perbarui informasi konten Anda
                </p>
              </div>
            </div>

            {/* Back Button */}
            <button
              onClick={() => navigate(-1)}
              className="flex items-center space-x-2 px-4 py-2 text-gray-600 hover:text-gray-800 hover:bg-gray-100/50 rounded-xl transition-all duration-200"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Kembali</span>
            </button>
          </div>
        </div>

        {/* Main Form */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6">
          {/* Enhanced Error Display */}
          {error && (
            <div className="mb-6 p-4 bg-gradient-to-r from-red-50 to-red-100 border border-red-200 text-red-700 rounded-xl flex items-center space-x-3">
              <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center flex-shrink-0">
                <X className="w-4 h-4 text-white" />
              </div>
              <p className="font-medium">{error}</p>
            </div>
          )}

          {/* Enhanced Form Fields */}
          <div className="space-y-6">
            {/* Title Field */}
            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-3">
                Judul <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 shadow-sm"
                placeholder="Masukkan judul yang menarik..."
                required
              />
            </div>

            {/* Category & Price Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-3">
                  Kategori <span className="text-red-500">*</span>
                </label>
                <select
                  name="category_id"
                  value={formData.category_id}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 shadow-sm"
                  required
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
                  Harga (Rp) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    min="0"
                    step="100"
                    placeholder="0"
                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 shadow-sm"
                    required
                  />
                  {formData.price == 0 && (
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-sm">
                        Gratis
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Description Field */}
            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-3">
                Deskripsi
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 shadow-sm resize-none"
                rows={4}
                placeholder="Jelaskan detail konten Anda..."
              />
            </div>

            {/* Tags Field */}
            <div>
              <label className="block text-sm font-semibold text-gray-800 mb-3 flex items-center">
                <Tag className="w-4 h-4 mr-2" />
                Tags
              </label>
              <input
                type="text"
                name="tags"
                value={formData.tags}
                onChange={handleInputChange}
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 shadow-sm"
                placeholder="desain, mockup, ui, premium..."
              />
              <p className="text-xs text-gray-500 mt-2 flex items-center">
                <Tag className="w-3 h-3 mr-1" />
                Pisahkan setiap tag dengan koma untuk memudahkan pencarian
              </p>
            </div>

            {/* Enhanced Action Buttons */}
            <div className="flex flex-col sm:flex-row justify-end gap-3 pt-6 border-t border-gray-100">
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
                type="button"
                onClick={handleSubmit}
                className="px-8 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 flex items-center justify-center space-x-2"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>Menyimpan...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Simpan Perubahan</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditForm;
