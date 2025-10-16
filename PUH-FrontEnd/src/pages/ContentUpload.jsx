import { UploadCloud, X, FileImage, Video, Tag, RefreshCw } from "lucide-react";
import { useRef, useState, useEffect } from "react";
import { useNotification } from "@/components/Notification";

export const UploadForm = () => {
  const fileInputRef = useRef(null);
  const [previews, setPreviews] = useState([]);
  const [error, setError] = useState("");
  const [categories, setCategories] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [settingsLoading, setSettingsLoading] = useState(true);
  const API_BASE_URL = import.meta.env.VITE_APP_API_BASE_URL;
  const [uploadType, setUploadType] = useState("digital"); // "digital" atau "product"

  const { showNotification } = useNotification();

  const [formData, setFormData] = useState({
    title: "",
    category_id: "",
    price: "0",
    description: "",
    tags: "",
    stock: "",
    status: "",
    weight: "",
    is_custom: "",
    type: "",
  });

  // Default settings structure with fallback values
  const [settings, setSettings] = useState({
    max_upload_size: 10485760, // 10MB in bytes
    allowed_file_types: ["jpg", "jpeg", "png", "mp4"],
    max_additional_files: 4,
    default_content_status: "inactive",
  });

  // Transform settings from API response
  const transformSettings = (apiSettings) => {
    const settingsMap = {
      upload_max_size: "max_upload_size",
      upload_allowed_types: "allowed_file_types",
      upload_max_files: "max_additional_files",
      default_content_status: "default_content_status",
    };

    const transformed = { ...settings }; // Start with defaults

    apiSettings.forEach((setting) => {
      const localKey = settingsMap[setting.key];
      if (localKey) {
        let value = setting.value;

        if (setting.key === "upload_max_size") {
          // Convert KB to bytes
          value = parseInt(value) * 1024;
        } else if (setting.key === "upload_allowed_types") {
          // Convert comma-separated string to array
          value = value.split(",").map((type) => type.trim());
        } else if (setting.key === "upload_max_files") {
          value = parseInt(value) || 4;
        }

        transformed[localKey] = value;
      }
    });

    return transformed;
  };

  useEffect(() => {
    const fetchSettings = async () => {
      setSettingsLoading(true);
      try {
        const token = localStorage.getItem("auth_token");
        const res = await fetch(`${API_BASE_URL}/api/products`, {
          headers: {
            method: POST,
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        });

        if (!res.ok) throw new Error("Gagal memuat pengaturan");
        const result = await res.json();

        if (result.status === "success" && result.data) {
          const transformedSettings = transformSettings(result.data);
          setSettings(transformedSettings);
        } else {
          showNotification(
            "Menggunakan pengaturan default karena gagal memuat dari server",
            "warning"
          );
        }
      } catch (err) {
        console.error("Error loading settings:", err);
        showNotification(
          "Menggunakan pengaturan default karena gagal memuat dari server",
          "warning"
        );
        // Keep using default settings
      } finally {
        setSettingsLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const handleFileChange = async (e) => {
    if (settingsLoading) {
      setError("Pengaturan masih dimuat, tunggu sebentar...");
      return;
    }

    const files = Array.from(e.target.files);

    // Check total file limit (1 main + additional files)
    const totalLimit = 1 + settings.max_additional_files;
    if (previews.length + files.length > totalLimit) {
      setError(
        `Maksimal ${settings.max_additional_files} file tambahan (total ${totalLimit} file)`
      );
      return;
    }

    // Validate each file
    for (const file of files) {
      const ext = file.name.split(".").pop().toLowerCase();

      // Check file size
      if (file.size > settings.max_upload_size) {
        setError(
          `File ${file.name} terlalu besar. Maksimal ${(
            settings.max_upload_size /
            1024 /
            1024
          ).toFixed(1)} MB`
        );
        return;
      }

      // Check file type
      if (!settings.allowed_file_types.includes(ext)) {
        setError(
          `Jenis file ${ext} tidak diizinkan. Yang diperbolehkan: ${settings.allowed_file_types.join(
            ", "
          )}`
        );
        return;
      }
    }

    // Check mixed content types
    const allFiles = [...previews, ...files];
    const hasImage = allFiles.some((f) => f.type?.startsWith?.("image/"));
    const hasVideo = allFiles.some((f) => f.type === "video/mp4");

    if (hasImage && hasVideo) {
      setError(
        "Konten hanya boleh berisi file gambar atau file video, tidak boleh dicampur."
      );
      return;
    }

    // Generate previews
    const newPreviews = await Promise.all(
      files.map(async (file) => {
        let previewUrl = "";
        if (file.type.startsWith("image/")) {
          previewUrl = URL.createObjectURL(file);
        } else if (file.type === "video/mp4") {
          previewUrl = await generateVideoPreview(file);
        }
        return { name: file.name, type: file.type, file, previewUrl };
      })
    );

    setPreviews((prev) => [...prev, ...newPreviews]);
    setError("");
  };

  const handleUploadClick = () => {
    if (settingsLoading) {
      setError("Pengaturan masih dimuat, tunggu sebentar...");
      return;
    }
    fileInputRef.current?.click();
  };

  const handleRemove = (name) =>
    setPreviews((prev) => prev.filter((f) => f.name !== name));

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    if (settingsLoading) {
      setError("Pengaturan masih dimuat, tunggu sebentar...");
      return;
    }
    setIsLoading(true);
    setError("");

    try {
      const price = parseInt(formData.price) || 0;

      if (!formData.title.trim()) throw new Error("Judul wajib diisi");
      if (!formData.category_id) throw new Error("Kategori wajib diisi");
      if (isNaN(price) || price < 0)
        throw new Error("Harga wajib diisi dengan nilai yang valid");
      if (price > 0 && price < 1000)
        throw new Error("Harga minimal adalah Rp 1.000 atau 0 untuk gratis");
      if (previews.length === 0)
        throw new Error("Masukkan konten minimal 1 file");

      const submitData = new FormData();
      submitData.append("title", formData.title);
      submitData.append("price", price);
      submitData.append("category_id", formData.category_id);
      submitData.append("type", uploadType);

      if (formData.description)
        submitData.append("description", formData.description);

      if (formData.tags.trim()) {
        formData.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean)
          .forEach((tag, idx) => submitData.append(`tags[${idx}]`, tag));
      }

      const mainFile = previews[0]?.file;
      if (mainFile) {
        submitData.append("main_file", mainFile);
        if (mainFile.type === "video/mp4") {
          const thumbnailFile = await generateThumbnailFile(mainFile);
          submitData.append("thumbnail_file", thumbnailFile);
        } else if (mainFile.type.startsWith("image/")) {
          submitData.append("thumbnail_file", mainFile);
        }
      }

      if (previews.length > 1) {
        previews.slice(1).forEach((fileObj, idx) => {
          submitData.append(`additional_files[${idx}]`, fileObj.file);
        });
      }

      const response = await fetch(
        `${API_BASE_URL}/api/v2/content-manage/upload`,
        {
          method: "POST",
          body: submitData,
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
          },
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Gagal mengupload konten");
      }

      const result = await response.json();
      setFormData({
        title: "",
        category_id: "",
        price: "0",
        description: "",
        tags: "",
        stock: "",
        status: "",
        weight: "",
        is_custom: "",
        type: "physical",
      });
      setPreviews([]);
      showNotification("Konten berhasil diupload!", "success");
    } catch (err) {
      setError(err.message);
      showNotification(err.message, "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitProduct = async () => {
    if (settingsLoading) {
      setError("Pengaturan masih dimuat, tunggu sebentar...");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const price = parseInt(formData.price) || 0;
      if (!formData.title.trim()) throw new Error("Nama produk wajib diisi");
      if (!formData.category_id) throw new Error("Kategori wajib diisi");
      if (isNaN(price) || price < 0)
        throw new Error("Harga wajib diisi dengan nilai yang valid");
      if (price > 0 && price < 1000)
        throw new Error("Harga minimal adalah Rp 1.000 atau 0 untuk gratis");
      if (previews.length === 0)
        throw new Error("Minimal 1 file produk harus diunggah");

      const submitData = new FormData();
      submitData.append("name", formData.title); // atau "title" tergantung backend
      submitData.append("price", price);
      submitData.append("category_id", formData.category_id);
      submitData.append("description", formData.description || "");
      submitData.append("stock", formData.stock || 0);
      submitData.append("weight", formData.weight || 0);
      submitData.append("status", formData.status || "active");
      submitData.append("is_custom", formData.is_custom || "0");
      submitData.append("type", formData.type || "physical");

      const mainFile = previews[0]?.file;
      if (mainFile) {
        submitData.append("thumbnail", mainFile);
      }

      console.log(
        "Data yang dikirim:",
        Object.fromEntries(submitData.entries())
      );

      const response = await fetch(`${API_BASE_URL}/api/products`, {
        method: "POST",
        body: submitData,
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
        },
      });

      const result = await response.json();
      console.log("Response dari server:", result);

      if (!response.ok)
        throw new Error(result.message || "Gagal mengupload produk");

      showNotification("Produk berhasil diupload!", "success");

      setFormData({
        title: "",
        price: "",
        category_id: "",
        description: "",
        stock: "",
        weight: "",
        status: "active",
        is_custom: "0",
      });
      setPreviews([]);
      setError("");
    } catch (err) {
      setError(err.message);
      showNotification(err.message, "error");
    } finally {
      setIsLoading(false);
    }
  };

  const generateVideoPreview = (file) => {
    return new Promise((resolve, reject) => {
      const video = document.createElement("video");
      video.src = URL.createObjectURL(file);
      video.muted = true;
      video.currentTime = 0;

      video.onloadedmetadata = () => {
        const targetTime = Math.min(1, video.duration - 0.1);
        video.currentTime = targetTime;
      };

      video.onseeked = () => {
        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const url = canvas.toDataURL("image/jpeg", 0.8);
        resolve(url);
      };

      video.onerror = (err) => reject(err);
    });
  };

  const generateThumbnailFile = (file, maxWidth = 480) => {
    return new Promise((resolve, reject) => {
      const video = document.createElement("video");
      video.src = URL.createObjectURL(file);
      video.muted = true;
      video.currentTime = 0;

      video.onloadedmetadata = () => {
        const targetTime = Math.min(1, video.duration - 0.1);
        video.currentTime = targetTime;
      };

      video.onseeked = () => {
        const scale = Math.min(maxWidth / video.videoWidth, 1);
        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth * scale;
        canvas.height = video.videoHeight * scale;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        canvas.toBlob(
          (blob) => {
            if (!blob) return reject("Gagal membuat thumbnail");
            const thumbFile = new File([blob], "thumbnail.jpg", {
              type: "image/jpeg",
            });
            resolve(thumbFile);
          },
          "image/jpeg",
          0.8
        );
      };

      video.onerror = (err) => reject(err);
    });
  };

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const token = localStorage.getItem("auth_token");
        const res = await fetch(`${API_BASE_URL}/api/v2/category-tag`, {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        });

        if (!res.ok)
          throw new Error(`Gagal memuat kategori. Status: ${res.status}`);
        const result = await res.json();
        setCategories(result.data.categories);
      } catch (err) {
        showNotification(err.message, "error");
      }
    };

    fetchCategories();
  }, []);

  // Show loading state while settings are being fetched
  if (settingsLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4 lg:p-6">
        <div className="w-full max-w-4xl mx-auto">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6">
            <div className="flex items-center justify-center space-x-3 py-12">
              <RefreshCw className="w-6 h-6 text-blue-500 animate-spin" />
              <p className="text-lg text-gray-600">
                Memuat pengaturan upload...
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4 lg:p-6 scrollbar-hide">
      <div className="w-full max-w-4xl mx-auto">
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6 mb-6">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-700 rounded-xl flex items-center justify-center">
              <UploadCloud className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-blue-500 bg-clip-text text-transparent">
                Upload Konten Mantap
              </h2>
              <p className="text-gray-600 text-sm">
                Bagikan karya digital Anda dengan komunitas
              </p>
            </div>
          </div>
        </div>

        <div className="flex space-x-4 mb-6">
          <button
            type="button"
            onClick={() => setUploadType("digital")}
            className={`px-4 py-2 rounded-xl font-medium shadow-sm transition-all duration-200 ${
              uploadType === "digital"
                ? "bg-blue-500 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            Upload Digital Content
          </button>

          <button
            type="button"
            onClick={() => setUploadType("product")}
            className={`px-4 py-2 rounded-xl font-medium shadow-sm transition-all duration-200 ${
              uploadType === "product"
                ? "bg-blue-500 text-white"
                : "bg-gray-200 text-gray-700 hover:bg-gray-300"
            }`}
          >
            Upload Product
          </button>
        </div>

        {uploadType === "digital" ? (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6">
            <div className="mb-6">
              <label className="block text-sm font-semibold text-gray-800 mb-3 flex items-center">
                <FileImage className="w-4 h-4 mr-2" />
                File Upload
              </label>

              <div
                className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer relative transition-all duration-300 ${
                  isDragging
                    ? "border-blue-400 bg-gradient-to-br from-blue-50 to-indigo-50 scale-105"
                    : "border-gray-300 hover:border-blue-400 hover:bg-gray-50/50"
                }`}
                onClick={handleUploadClick}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
                    handleFileChange({
                      target: { files: e.dataTransfer.files },
                    });
                    e.dataTransfer.clearData();
                  }
                }}
              >
                <input
                  type="file"
                  accept={settings.allowed_file_types
                    .map((ext) => `.${ext}`)
                    .join(",")}
                  multiple
                  className="hidden"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                />

                <div className="flex flex-col items-center space-y-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-purple-100 rounded-2xl flex items-center justify-center">
                    <UploadCloud className="h-8 w-8 text-blue-500" />
                  </div>
                  <div>
                    <p className="text-lg font-semibold text-gray-700">
                      {isDragging
                        ? "Lepaskan file di sini"
                        : "Klik untuk upload atau drag & drop"}
                    </p>
                    <p className="text-sm text-gray-500 mt-2">
                      {settings.allowed_file_types.join(", ").toUpperCase()}{" "}
                      hingga{" "}
                      {(settings.max_upload_size / 1024 / 1024).toFixed(1)}
                      MB — maksimal {1 + settings.max_additional_files} file
                    </p>
                  </div>
                </div>
              </div>

              {previews.length > 0 && (
                <div className="mt-6">
                  <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center">
                    <Video className="w-4 h-4 mr-2" />
                    File Terpilih ({previews.length})
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {previews.map((file, idx) => (
                      <div
                        key={idx}
                        className="relative group bg-white rounded-xl overflow-hidden shadow-lg border border-gray-200/50 transition-all duration-300 hover:shadow-xl hover:scale-105"
                      >
                        <div className="aspect-square relative">
                          {file.previewUrl ? (
                            <img
                              src={file.previewUrl}
                              alt={file.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="flex items-center justify-center h-full bg-gradient-to-br from-gray-100 to-gray-200 text-xs text-gray-600 text-center p-2">
                              {file.name}
                            </div>
                          )}

                          <div className="absolute top-2 left-2">
                            <span className="inline-flex items-center px-2 py-1 rounded-lg text-xs font-semibold bg-white/90 backdrop-blur-sm text-gray-700 shadow-sm">
                              {file.type.includes("video") ? "VIDEO" : "IMAGE"}
                            </span>
                          </div>

                          <button
                            type="button"
                            className="absolute top-2 right-2 w-6 h-6 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-200 hover:scale-110"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRemove(file.name);
                            }}
                          >
                            <X className="h-3 w-3 text-white" />
                          </button>
                        </div>

                        <div className="p-2">
                          <p className="text-xs text-gray-600 truncate font-medium">
                            {file.name}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {error && (
              <div className="mb-6 p-4 bg-gradient-to-r from-red-50 to-red-100 border border-red-200 text-red-700 rounded-xl flex items-center space-x-3">
                <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center flex-shrink-0">
                  <X className="w-4 h-4 text-white" />
                </div>
                <p className="font-medium">{error}</p>
              </div>
            )}

            <div className="space-y-6">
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
                      step="1000"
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

              <div className="flex justify-end pt-4">
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="px-8 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 flex items-center space-x-2"
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      <span>Mengupload...</span>
                    </>
                  ) : (
                    <>
                      <UploadCloud className="w-4 h-4" />
                      <span>Upload Konten</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6">
            {/* FORM UNTUK PRODUK */}
            {/* Bisa copy sebagian field di atas, atau tambahkan field khusus produk */}
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-3 flex items-center">
                  <FileImage className="w-4 h-4 mr-2" />
                  File Upload
                </label>

                <div
                  className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer relative transition-all duration-300 ${
                    isDragging
                      ? "border-blue-400 bg-gradient-to-br from-blue-50 to-indigo-50 scale-105"
                      : "border-gray-300 hover:border-blue-400 hover:bg-gray-50/50"
                  }`}
                  onClick={handleUploadClick}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    if (
                      e.dataTransfer.files &&
                      e.dataTransfer.files.length > 0
                    ) {
                      handleFileChange({
                        target: { files: e.dataTransfer.files },
                      });
                      e.dataTransfer.clearData();
                    }
                  }}
                >
                  <input
                    type="file"
                    accept={settings.allowed_file_types
                      .map((ext) => `.${ext}`)
                      .join(",")}
                    multiple
                    className="hidden"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                  />

                  <div className="flex flex-col items-center space-y-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-purple-100 rounded-2xl flex items-center justify-center">
                      <UploadCloud className="h-8 w-8 text-blue-500" />
                    </div>
                    <div>
                      <p className="text-lg font-semibold text-gray-700">
                        {isDragging
                          ? "Lepaskan file di sini"
                          : "Klik untuk upload atau drag & drop"}
                      </p>
                      <p className="text-sm text-gray-500 mt-2">
                        {settings.allowed_file_types.join(", ").toUpperCase()}{" "}
                        hingga{" "}
                        {(settings.max_upload_size / 1024 / 1024).toFixed(1)}
                        MB — maksimal {1 + settings.max_additional_files} file
                      </p>
                    </div>
                  </div>
                </div>
                {previews.length > 0 && (
                  <div className="mt-6">
                    <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center">
                      <Video className="w-4 h-4 mr-2" />
                      File Terpilih ({previews.length})
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                      {previews.map((file, idx) => (
                        <div
                          key={idx}
                          className="relative group bg-white rounded-xl overflow-hidden shadow-lg border border-gray-200/50 transition-all duration-300 hover:shadow-xl hover:scale-105"
                        >
                          <div className="aspect-square relative">
                            {file.previewUrl ? (
                              <img
                                src={file.previewUrl}
                                alt={file.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="flex items-center justify-center h-full bg-gradient-to-br from-gray-100 to-gray-200 text-xs text-gray-600 text-center p-2">
                                {file.name}
                              </div>
                            )}

                            <div className="absolute top-2 left-2">
                              <span className="inline-flex items-center px-2 py-1 rounded-lg text-xs font-semibold bg-white/90 backdrop-blur-sm text-gray-700 shadow-sm">
                                {file.type.includes("video")
                                  ? "VIDEO"
                                  : "IMAGE"}
                              </span>
                            </div>

                            <button
                              type="button"
                              className="absolute top-2 right-2 w-6 h-6 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-200 hover:scale-110"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRemove(file.name);
                              }}
                            >
                              <X className="h-3 w-3 text-white" />
                            </button>
                          </div>

                          <div className="p-2">
                            <p className="text-xs text-gray-600 truncate font-medium">
                              {file.name}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {error && (
                <div className="mb-6 p-4 bg-gradient-to-r from-red-50 to-red-100 border border-red-200 text-red-700 rounded-xl flex items-center space-x-3">
                  <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center flex-shrink-0">
                    <X className="w-4 h-4 text-white" />
                  </div>
                  <p className="font-medium">{error}</p>
                </div>
              )}

              <div className="space-y-6">
                <label className="block text-sm font-semibold text-gray-800 mb-3">
                  Nama Produk <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 shadow-sm"
                  placeholder="Masukkan nama produk..."
                  required
                />
              </div>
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
                      step="1000"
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
              {/* Input Stok */}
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

              {/* Input Weight */}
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
                  placeholder="Masukkan berat produk (kg)..."
                />
              </div>

              {/* Input Status */}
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
                  <option value="">Pilih status...</option>
                  <option value="1">Aktif</option>
                  <option value="0">Nonaktif</option>
                </select>
              </div>

              {/* Input Custom */}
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
                    <span className="text-gray-700 text-sm">
                      Ya, bisa dicustom
                    </span>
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
              <div className="flex justify-end pt-4">
                <button
                  type="button"
                  onClick={handleSubmitProduct}
                  className="px-8 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 flex items-center space-x-2"
                  disabled={
                    previews.length === 0 || isLoading || settingsLoading
                  }
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      <span>Mengupload...</span>
                    </>
                  ) : (
                    <>
                      <UploadCloud className="w-4 h-4" />
                      <span>Upload Product/Service</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UploadForm;
