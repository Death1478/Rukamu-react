import React, { useState, useEffect } from "react";
import {
  Save,
  Server,
  FileType,
  Users,
  Eye,
  Wrench,
  Cog,
  RefreshCw,
} from "lucide-react";
import { useNotification } from "@/components/Notification";

const Settings = () => {
  const [settings, setSettings] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [error, setError] = useState("");

  const API_BASE_URL = import.meta.env.VITE_APP_API_BASE_URL;
  const { showNotification } = useNotification();

  // Map database keys to frontend structure
  const settingKeyMap = {
    upload_max_size: "maxContentSize",
    upload_allowed_types: "allowedTypes",
    upload_max_files: "maxExtraFiles",
    default_content_status: "defaultStatusActive",
    pagination_feed: "paginationFeed",
    pagination_manage_content: "paginationManage",
    pagination_transactions: "paginationTransaction",
    maintenance_mode: "maintenanceMode",
    admin_email: "adminEmail",
    admin_whatsapp: "adminWhatsapp",
  };

  // Fetch settings from API
  const fetchSettings = async () => {
    setIsFetching(true);
    setError("");

    try {
      const token = localStorage.getItem("auth_token");
      const response = await fetch(`${API_BASE_URL}/api/v2/settings`, {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      // console.log(result);
      if (result.status === "success" && result.data) {
        // Transform API response to component state structure
        const transformedSettings = {};

        result.data.forEach((setting) => {
          const frontendKey = settingKeyMap[setting.key];
          if (frontendKey) {
            let value = setting.value;

            // Convert values based on type
            if (setting.type === "integer") {
              value = parseInt(value) || 0;
            } else if (setting.type === "boolean") {
              value = value === "1" || value === "true" || value === true;
            } else if (setting.key === "default_content_status") {
              value = value === "active";
            } else if (setting.key === "upload_max_size") {
              value = Math.round(parseInt(value) / 1024);
            }

            transformedSettings[frontendKey] = value;
          }
        });

        setSettings(transformedSettings);
      }
    } catch (err) {
      console.error("Error fetching settings:", err);
      setError("Gagal memuat pengaturan: " + err.message);
      showNotification("Gagal memuat pengaturan: " + err.message, "error");
    } finally {
      setIsFetching(false);
    }
  };

  // Update individual setting
  const updateSetting = async (dbKey, value, type = "string") => {
    const token = localStorage.getItem("auth_token");

    // Find setting ID by key (you might need to store this during fetch)
    const response = await fetch(`${API_BASE_URL}/api/v2/settings`, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    const result = await response.json();
    const setting = result.data?.find((s) => s.key === dbKey);

    if (!setting) {
      throw new Error(`Setting ${dbKey} tidak ditemukan`);
    }

    const updateResponse = await fetch(
      `${API_BASE_URL}/api/v2/settings/${setting.id}`,
      {
        method: "PUT",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          key: dbKey,
          value: value.toString(),
          type: type,
        }),
      }
    );

    if (!updateResponse.ok) {
      const errorData = await updateResponse.json();
      throw new Error(errorData.message || `Gagal mengupdate ${dbKey}`);
    }

    return updateResponse.json();
  };

  // Save all settings
  const handleSave = async () => {
    setIsLoading(true);
    setError("");

    try {
      // Prepare updates for each setting
      const updates = [
        updateSetting("upload_max_size", settings.maxContentSize, "integer"), // Convert MB to KB
        updateSetting("upload_allowed_types", settings.allowedTypes, "string"),
        updateSetting("upload_max_files", settings.maxExtraFiles, "integer"),
        updateSetting(
          "default_content_status",
          settings.defaultStatusActive ? "active" : "inactive",
          "string"
        ),
        updateSetting("pagination_feed", settings.paginationFeed, "integer"),
        updateSetting(
          "pagination_manage_content",
          settings.paginationManage,
          "integer"
        ),
        updateSetting(
          "pagination_transactions",
          settings.paginationTransaction,
          "integer"
        ),
        updateSetting("admin_email", settings.adminEmail, "string"),
        updateSetting("admin_whatsapp", settings.adminWhatsapp, "string"),
        updateSetting(
          "maintenance_mode",
          settings.maintenanceMode ? "1" : "0",
          "boolean"
        ),
      ];

      // Execute all updates
      await Promise.all(updates);

      showNotification("Pengaturan berhasil disimpan!", "success");

      // Refresh settings from server
      await fetchSettings();
    } catch (err) {
      console.error("Error saving settings:", err);
      setError(err.message);
      showNotification(err.message, "error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setSettings((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Load settings on component mount
  useEffect(() => {
    fetchSettings();
  }, []);

  if (isFetching) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4 lg:p-6 scrollbar-hide">
        <div className="w-full max-w-4xl mx-auto">
          <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6">
            <div className="flex items-center justify-center space-x-3 py-12">
              <RefreshCw className="w-6 h-6 text-blue-500 animate-spin" />
              <p className="text-lg text-gray-600">Memuat pengaturan...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4 lg:p-6">
      <div className="w-full max-w-4xl mx-auto">
        {/* Header Section */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-blue-700 rounded-xl flex items-center justify-center">
                <Cog className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-blue-500 bg-clip-text text-transparent">
                  Pengaturan Aplikasi
                </h2>
                <p className="text-gray-600 text-sm">
                  Kelola konfigurasi dan preferensi sistem
                </p>
              </div>
            </div>

            {/* Refresh Button */}
            <button
              onClick={fetchSettings}
              className="p-2 text-gray-400 hover:text-blue-500 transition-colors duration-200"
              title="Refresh pengaturan"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-gradient-to-r from-red-50 to-red-100 border border-red-200 text-red-700 rounded-xl flex items-center space-x-3">
            <div className="w-8 h-8 bg-red-500 rounded-lg flex items-center justify-center flex-shrink-0">
              <Wrench className="w-4 h-4 text-white" />
            </div>
            <p className="font-medium">{error}</p>
          </div>
        )}

        {/* Main Settings Form */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-gray-200/50 p-6">
          <div className="space-y-8">
            {/* Content Settings Section */}
            <div>
              <h3 className="text-lg font-semibold text-gray-800 mb-6 flex items-center">
                <FileType className="w-5 h-5 mr-2 text-blue-500" />
                Pengaturan Konten
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Max Content Size */}
                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-3">
                    Ukuran Maksimal Konten (MB){" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={
                      settings.maxContentSize !== "" &&
                      settings.maxContentSize !== null
                        ? Math.round(settings.maxContentSize / 1024)
                        : ""
                    }
                    onChange={(e) => {
                      const val = e.target.value;
                      // kalau kosong, jangan paksa langsung parseInt
                      if (val === "") {
                        handleInputChange("maxContentSize", "");
                      } else {
                        const num = parseInt(val, 10);
                        if (!isNaN(num)) {
                          handleInputChange("maxContentSize", num * 1024);
                        }
                      }
                    }}
                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 shadow-sm"
                    placeholder="10"
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    Batas ukuran file yang dapat diupload
                  </p>
                </div>

                {/* Max Extra Files */}
                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-3">
                    Batas File Tambahan <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="10"
                    value={settings.maxExtraFiles || 3}
                    onChange={(e) =>
                      handleInputChange(
                        "maxExtraFiles",
                        parseInt(e.target.value) || 3
                      )
                    }
                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 shadow-sm"
                    placeholder="3"
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    Jumlah maksimal file tambahan per konten
                  </p>
                </div>
              </div>

              {/* Allowed File Types */}
              <div className="mt-6">
                <label className="block text-sm font-semibold text-gray-800 mb-3">
                  Jenis File yang Diizinkan{" "}
                  <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={settings.allowedTypes || "jpg,png,mp4"}
                  onChange={(e) =>
                    handleInputChange("allowedTypes", e.target.value)
                  }
                  className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 shadow-sm"
                  placeholder="jpg,png,mp4,svg"
                />
                <p className="text-xs text-gray-500 mt-2">
                  Pisahkan setiap jenis file dengan koma
                </p>
              </div>
            </div>

            {/* Display Settings Section */}
            <div className="border-t border-gray-200 pt-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-6 flex items-center">
                <Eye className="w-5 h-5 mr-2 text-blue-500" />
                Pengaturan Tampilan
              </h3>

              <div>
                <label className="block text-sm font-semibold text-gray-800 mb-4">
                  Jumlah Item per Halaman
                </label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-2">
                      Feed Content
                    </label>
                    <input
                      type="number"
                      min="10"
                      max="50"
                      value={settings.paginationFeed || 10}
                      onChange={(e) =>
                        handleInputChange(
                          "paginationFeed",
                          parseInt(e.target.value) || 10
                        )
                      }
                      className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 shadow-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-2">
                      Manage Content
                    </label>
                    <input
                      type="number"
                      min="10"
                      max="50"
                      value={settings.paginationManage || 20}
                      onChange={(e) =>
                        handleInputChange(
                          "paginationManage",
                          parseInt(e.target.value) || 20
                        )
                      }
                      className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 shadow-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-2">
                      Transaction
                    </label>
                    <input
                      type="number"
                      min="10"
                      max="50"
                      value={settings.paginationTransaction || 15}
                      onChange={(e) =>
                        handleInputChange(
                          "paginationTransaction",
                          parseInt(e.target.value) || 15
                        )
                      }
                      className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 shadow-sm"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Admin Contact Settings */}
            <div className="border-t border-gray-200 pt-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-6 flex items-center">
                <Users className="w-5 h-5 mr-2 text-blue-500" />
                Kontak Admin
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Admin Email */}
                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-3">
                    Email Admin
                  </label>
                  <input
                    type="email"
                    value={settings.adminEmail || ""}
                    onChange={(e) =>
                      handleInputChange("adminEmail", e.target.value)
                    }
                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 shadow-sm"
                    placeholder="admin@example.com"
                  />
                </div>

                {/* Admin WhatsApp */}
                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-3">
                    Nomor WhatsApp Admin
                  </label>
                  <input
                    type="text"
                    value={settings.adminWhatsapp || ""}
                    onChange={(e) =>
                      handleInputChange("adminWhatsapp", e.target.value)
                    }
                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all duration-200 shadow-sm"
                    placeholder="6281234567890"
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    Gunakan format internasional (contoh: 6281234567890)
                  </p>
                </div>
              </div>
            </div>

            {/* System Settings Section */}
            <div className="border-t border-gray-200 pt-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-6 flex items-center">
                <Server className="w-5 h-5 mr-2 text-blue-500" />
                Pengaturan Sistem
              </h3>

              <div className="space-y-6">
                {/* Default Status Active */}
                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-gray-100/50 rounded-xl border border-gray-200/50">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-emerald-100 to-emerald-200 rounded-lg flex items-center justify-center">
                      <Users className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-gray-800 block">
                        Status Default Konten Aktif
                      </label>
                      <p className="text-xs text-gray-500">
                        Konten baru otomatis diaktifkan setelah upload
                      </p>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.defaultStatusActive || false}
                      onChange={(e) =>
                        handleInputChange(
                          "defaultStatusActive",
                          e.target.checked
                        )
                      }
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-gradient-to-r peer-checked:from-blue-500 peer-checked:to-blue-600"></div>
                  </label>
                </div>

                {/* Maintenance Mode */}
                <div className="flex items-center justify-between p-4 bg-gradient-to-r from-red-50 to-red-100/50 rounded-xl border border-red-200/50">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-red-100 to-red-200 rounded-lg flex items-center justify-center">
                      <Wrench className="w-5 h-5 text-red-600" />
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-gray-800 block">
                        Maintenance Mode
                      </label>
                      <p className="text-xs text-gray-500">
                        Nonaktifkan akses aplikasi untuk pemeliharaan
                      </p>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.maintenanceMode || false}
                      onChange={(e) =>
                        handleInputChange("maintenanceMode", e.target.checked)
                      }
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-red-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-gradient-to-r peer-checked:from-red-500 peer-checked:to-red-600"></div>
                  </label>
                </div>
              </div>
            </div>
            {/* Save Button */}
            <div className="flex justify-end pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={handleSave}
                className="px-8 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 flex items-center space-x-2"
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
                    <span>Simpan Pengaturan</span>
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

export default Settings;
