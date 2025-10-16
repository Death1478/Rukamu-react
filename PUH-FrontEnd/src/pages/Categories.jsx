import { Plus, Edit, Trash2, Save, Folder, Tag, Settings } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ConfirmModal } from "@/components/ConfirmModal";
import { useNotification } from "@/components/Notification";

export const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [newCategory, setNewCategory] = useState("");
  const [newTag, setNewTag] = useState("");
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [editingName, setEditingName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_APP_API_BASE_URL;
  const token = localStorage.getItem("auth_token");

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteType, setDeleteType] = useState(""); // "category" atau "tag"

  const { showNotification } = useNotification();

  const confirmDelete = (id, type) => {
    setDeleteTarget(id);
    setDeleteType(type);
    setConfirmOpen(true);
  };

  //ambil kategori dan tag
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const res = await fetch(`${API_BASE_URL}/api/v2/category-tag`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) throw new Error(res.status);

        const result = await res.json();

        const categories = result.data?.categories || [];
        const tags = result.data?.tags || [];

        if (Array.isArray(categories)) setCategories(categories);
        if (Array.isArray(tags)) setTags(tags);
      } catch (err) {
        showNotification(err.message, "error");
        // console.error("Error fetching category tag:", err);
        navigate("/login");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [API_BASE_URL, token]);

  const editCategory = async (id, newName) => {
    if (newName.trim()) {
      const res = await fetch(`${API_BASE_URL}/api/v2/category/${id}/edit`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: newName.trim() }),
      });
      if (res.ok) {
        const updated = await res.json();
        setCategories(categories.map((c) => (c.id === id ? updated.data : c)));
        showNotification(updated.message, "success");
      }
    }
  };

  const startEditCategory = (category) => {
    setEditingCategoryId(category.id);
    setEditingName(category.name);
  };

  const saveEditCategory = async (id) => {
    await editCategory(id, editingName);
    setEditingCategoryId(null);
    setEditingName("");
  };

  const addCategory = async () => {
    if (newCategory.trim()) {
      try {
        const res = await fetch(`${API_BASE_URL}/api/v2/category`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ name: newCategory.trim() }),
        });

        const data = await res.json();

        if (res.ok) {
          setCategories([...categories, data.data]);
          setNewCategory("");
          showNotification("Kategori Berhasil Dibuat.", "success");
        } else {
          showNotification(data.message || "Terjadi kesalahan.", "error");
        }
      } catch (err) {
        console.error(err);
        showNotification("Gagal terhubung ke server.", "error");
      }
    }
  };

  const addTag = async () => {
    if (newTag.trim()) {
      try {
        const res = await fetch(`${API_BASE_URL}/api/v2/tag`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ name: newTag.trim() }),
        });

        const data = await res.json();

        if (res.ok) {
          setTags([...tags, data.data]);
          setNewTag("");
          showNotification("Tag Berhasil Dibuat.", "success");
        } else {
          showNotification(data.message || "Gagal menambahkan tag.", "error");
        }
      } catch (err) {
        console.error(err);
        showNotification("Gagal terhubung ke server.", "error");
      }
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || !deleteType) return;

    const url = `${API_BASE_URL}/api/v2/${deleteType}/${deleteTarget}`;
    try {
      const res = await fetch(url, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      const result = await res.json();

      if (res.ok && result.status === "success") {
        if (deleteType === "category") {
          setCategories(categories.filter((c) => c.id !== deleteTarget));
        } else if (deleteType === "tag") {
          setTags(tags.filter((t) => t.id !== deleteTarget));
        }

        showNotification(result.message || "Berhasil dihapus.", "info");
      } else {
        showNotification(result.message || "Gagal menghapus.", "error");
      }
    } catch (error) {
      showNotification("Terjadi kesalahan server.", "error");
      console.error(error);
    }

    setConfirmOpen(false);
    setDeleteTarget(null);
    setDeleteType("");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4 lg:p-6 scrollbar-hide">
      <div className="max-w-6xl mx-auto">
        {/* Enhanced Header */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6 mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-700 rounded-xl flex items-center justify-center">
              <Settings className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-blue-500 bg-clip-text text-transparent">
                Manajemen Kategori & Tag
              </h1>
              <p className="text-gray-600 text-sm">
                Kelola sistem kategorisasi dan tag untuk konten digital
              </p>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-16 space-y-4">
            <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-500 rounded-full animate-spin"></div>
            <p className="text-gray-600 font-medium">Memuat data...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {/* Enhanced Categories Section */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-blue-200 rounded-xl flex items-center justify-center">
                  <Folder className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-800">
                    Kelola Kategori
                  </h3>
                  <p className="text-sm text-gray-600">
                    Organisasi konten berdasarkan kategori
                  </p>
                </div>
              </div>

              {/* Add Category Form */}
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Tambah Kategori Baru
                  </label>
                  <input
                    type="text"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    placeholder="Contoh: UI Design, Illustration, Photography..."
                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 shadow-sm"
                    onKeyPress={(e) => e.key === "Enter" && addCategory()}
                  />
                </div>
                <button
                  type="button"
                  onClick={addCategory}
                  disabled={!newCategory.trim()}
                  className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white py-3 rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 transform hover:scale-105"
                >
                  <Plus className="h-4 w-4" />
                  <span className="font-semibold">Tambah Kategori</span>
                </button>
              </div>

              {/* Categories List */}
              <div className="space-y-3 max-h-96 overflow-y-auto overflow-x-hidden scrollbar-hide p-2">
                {categories.length > 0 ? (
                  categories.map((category) => (
                    <div
                      key={category.id}
                      className="group flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl border border-gray-200/50 hover:shadow-md transition-all duration-200 hover:scale-[1.02]"
                    >
                      {editingCategoryId === category.id ? (
                        <input
                          type="text"
                          value={editingName}
                          onChange={(e) => setEditingName(e.target.value)}
                          className="flex-1 px-3 py-2 border border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500/50 bg-white"
                          onKeyPress={(e) =>
                            e.key === "Enter" && saveEditCategory(category.id)
                          }
                          autoFocus
                        />
                      ) : (
                        <div className="flex items-center space-x-3 flex-1">
                          <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                            <Folder className="w-4 h-4 text-white" />
                          </div>
                          <span className="text-sm font-semibold text-gray-800 group-hover:text-blue-600 transition-colors duration-200">
                            {category.name}
                          </span>
                        </div>
                      )}

                      <div className="flex items-center space-x-2">
                        {editingCategoryId === category.id ? (
                          <button
                            className="p-2 text-emerald-600 hover:text-emerald-800 hover:bg-emerald-50 rounded-lg transition-all duration-200"
                            onClick={() => saveEditCategory(category.id)}
                          >
                            <Save className="h-4 w-4" />
                          </button>
                        ) : (
                          <button
                            className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-all duration-200"
                            onClick={() => startEditCategory(category)}
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                        )}
                        <button
                          onClick={() => confirmDelete(category.id, "category")}
                          className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-all duration-200"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <Folder className="w-8 h-8 text-gray-400" />
                    </div>
                    <p className="text-gray-500 text-sm">
                      Belum ada kategori. Tambahkan kategori pertama!
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Enhanced Tags Section */}
            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6">
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-emerald-100 to-emerald-200 rounded-xl flex items-center justify-center">
                  <Tag className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-800">
                    Kelola Tags
                  </h3>
                  <p className="text-sm text-gray-600">
                    Label untuk memudahkan pencarian konten
                  </p>
                </div>
              </div>

              {/* Add Tag Form */}
              <div className="space-y-4 mb-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Tambah Tag Baru
                  </label>
                  <input
                    type="text"
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    placeholder="Contoh: premium, free, trending, new..."
                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all duration-200 shadow-sm"
                    onKeyPress={(e) => e.key === "Enter" && addTag()}
                  />
                </div>
                <button
                  type="button"
                  onClick={addTag}
                  disabled={!newTag.trim()}
                  className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 text-white py-3 rounded-xl hover:from-emerald-600 hover:to-emerald-700 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2 transform hover:scale-105"
                >
                  <Plus className="h-4 w-4" />
                  <span className="font-semibold">Tambah Tag</span>
                </button>
              </div>

              {/* Tags Display */}
              <div className="max-h-96 overflow-y-auto overflow-x-hidden scrollbar-hide p-2">
                {tags.length > 0 ? (
                  <div className="flex flex-wrap gap-3">
                    {tags.map((tag) => (
                      <div
                        key={tag.id}
                        className="group flex items-center bg-gradient-to-r from-gray-50 to-gray-100 rounded-full px-4 py-2 border border-gray-200/50 hover:shadow-md transition-all duration-200 hover:scale-105"
                      >
                        <div className="w-6 h-6 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-full flex items-center justify-center mr-2">
                          <Tag className="w-3 h-3 text-white" />
                        </div>
                        <span className="text-sm font-medium text-gray-800 mr-2">
                          {tag.name}
                        </span>
                        <button
                          onClick={() => confirmDelete(tag.id, "tag")}
                          className="p-1 text-red-600 hover:text-red-800 hover:bg-red-100 rounded-full transition-all duration-200 opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                      <Tag className="w-8 h-8 text-gray-400" />
                    </div>
                    <p className="text-gray-500 text-sm">
                      Belum ada tag. Tambahkan tag pertama!
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Summary Statistics */}
        {!isLoading && (categories.length > 0 || tags.length > 0) && (
          <div className="mt-6 bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6">
            <h4 className="text-lg font-bold text-gray-800 mb-4">
              Statistik Sistem
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-blue-200 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <Folder className="w-6 h-6 text-blue-600" />
                </div>
                <div className="text-2xl font-bold text-gray-900">
                  {categories.length}
                </div>
                <div className="text-sm text-gray-600">Total Kategori</div>
              </div>
              <div className="text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-emerald-100 to-emerald-200 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <Tag className="w-6 h-6 text-emerald-600" />
                </div>
                <div className="text-2xl font-bold text-gray-900">
                  {tags.length}
                </div>
                <div className="text-sm text-gray-600">Total Tags</div>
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
            deleteType === "category" ? "kategori" : "tag"
          } ini?`}
          onConfirm={handleConfirmDelete}
        />
      )}
    </div>
  );
};

export default Categories;
