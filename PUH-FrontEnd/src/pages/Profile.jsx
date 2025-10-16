import React, { useEffect, useState } from "react";
import {
  User,
  Mail,
  Shield,
  Calendar,
  Clock,
  Settings,
  Edit3,
  Camera,
  LockOpen,
  Lock,
  Check,
  X,
  AlertCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const Profile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [tempUsername, setTempUsername] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateMessage, setUpdateMessage] = useState({ type: "", text: "" });

  const API_BASE_URL = import.meta.env.VITE_APP_API_BASE_URL;
  const navigate = useNavigate();

  const token = localStorage.getItem("auth_token");
  if (!token) {
    navigate("/login");
  }

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/v2/profile`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
      },
    })
      .then((res) => res.json())
      .then((result) => {
        const data = result.data;
        setProfile(data);
        setTempUsername(data.username);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching profile:", error);
        setLoading(false);
      });
  }, [API_BASE_URL]);

  // Clear message after 3 seconds
  useEffect(() => {
    if (updateMessage.text) {
      const timer = setTimeout(() => {
        setUpdateMessage({ type: "", text: "" });
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [updateMessage]);

  const getRoleColor = (role) => {
    const colors = {
      admin: "bg-purple-100 text-purple-800 border-purple-200",
      user: "bg-blue-100 text-blue-800 border-blue-200",
      moderator: "bg-green-100 text-green-800 border-green-200",
    };
    return colors[role] || "bg-gray-100 text-gray-800 border-gray-200";
  };

  const validateUsername = (username) => {
    if (!username || username.trim().length < 3) {
      return "Username minimal 3 karakter";
    }
    if (username.trim().length > 20) {
      return "Username maksimal 20 karakter";
    }
    if (!/^[a-zA-Z0-9\s_-]+$/.test(username.trim())) {
      return "Username hanya boleh berisi huruf, angka, spasi, underscore, dan tanda hubung";
    }
    if (/\s{2,}/.test(username.trim())) {
      return "Username tidak boleh memiliki spasi berturut-turut";
    }
    return null;
  };

  const updateUsername = async (newUsername) => {
    const trimmedUsername = newUsername.trim();

    // Validate username
    const validationError = validateUsername(trimmedUsername);
    if (validationError) {
      setUpdateMessage({ type: "error", text: validationError });
      setTempUsername(profile.username);
      return;
    }

    // Don't update if username hasn't changed
    if (trimmedUsername === profile.username) {
      setIsEditing(false);
      return;
    }

    setIsUpdating(true);

    try {
      const res = await fetch(`${API_BASE_URL}/api/v2/profile/username`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ username: trimmedUsername }),
      });

      const result = await res.json();

      if (result.status !== "success") {
        const errorMessage = result.errors
          ? Array.isArray(result.errors)
            ? result.errors.join(", ")
            : result.errors
          : result.message || "Gagal memperbarui username";

        setUpdateMessage({ type: "error", text: errorMessage });
        setTempUsername(profile.username); // Reset to original username
        return;
      }

      setProfile((prev) => ({ ...prev, username: result.data.username }));
      setTempUsername(result.data.username);
      setUpdateMessage({
        type: "success",
        text: result.message || "Username berhasil diperbarui",
      });
    } catch (error) {
      console.error("Update username error:", error);
      setUpdateMessage({
        type: "error",
        text: "Terjadi kesalahan saat memperbarui username",
      });
      setTempUsername(profile.username); // Reset to original username
    } finally {
      setIsUpdating(false);
    }
  };

  const handleUsernameEdit = () => {
    setIsEditing(true);
    setTempUsername(profile.username);
    setUpdateMessage({ type: "", text: "" }); // Clear any previous messages
  };

  const handleUsernameCancel = () => {
    setTempUsername(profile.username);
    setIsEditing(false);
    setUpdateMessage({ type: "", text: "" });
  };

  const handleUsernameSave = async () => {
    await updateUsername(tempUsername);
    setIsEditing(false);
  };

  const getInitials = (name) => {
    if (!name) return "G";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center scrollbar-hide">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
          <p className="text-gray-600 font-medium">Memuat profil...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <User className="w-8 h-8 text-red-600" />
          </div>
          <p className="text-gray-700 font-medium">Gagal memuat profil</p>
          <p className="text-gray-500 text-sm mt-1">Silakan coba lagi nanti</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Update Message */}
        {updateMessage.text && (
          <div
            className={`mb-6 p-4 rounded-lg flex items-center gap-3 ${
              updateMessage.type === "success"
                ? "bg-green-50 border border-green-200 text-green-800"
                : "bg-red-50 border border-red-200 text-red-800"
            }`}
          >
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p className="font-medium">{updateMessage.text}</p>
          </div>
        )}

        {/* Header Card */}
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden mb-6">
          <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 h-32 relative">
            <div className="absolute inset-0 bg-black bg-opacity-20"></div>
            <div className="absolute top-4 right-4 flex items-center gap-2">
              <div
                className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  profile.set_password === 1
                    ? "bg-green-100 text-green-800 border border-green-200"
                    : "bg-orange-100 text-orange-800 border border-orange-200"
                }`}
              >
                {profile.set_password === 1 ? "Password Set" : "No Password"}
              </div>
              <button className="p-2 bg-white bg-opacity-20 rounded-lg hover:bg-opacity-30 transition-all duration-200">
                {profile.set_password === 1 ? (
                  <Lock className="w-5 h-5 text-black" />
                ) : (
                  <LockOpen className="w-5 h-5 text-black" />
                )}
              </button>
            </div>
          </div>

          <div className="relative px-8 pb-8">
            {/* Profile Picture */}
            <div className="flex justify-center -mt-16 mb-6">
              <div className="relative">
                <div className="w-32 h-32 bg-gradient-to-br from-blue-400 to-blue-700 rounded-full flex items-center justify-center text-3xl font-bold text-white shadow-2xl border-4 border-white">
                  {getInitials(profile.username)}
                </div>
                <button className="absolute bottom-2 right-2 p-2 bg-white rounded-full shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105">
                  <Camera className="w-4 h-4 text-gray-600" />
                </button>
              </div>
            </div>

            {/* Profile Name & Status */}
            <div className="text-center mb-6">
              <div className="flex items-center justify-center gap-2 mb-2">
                {isEditing ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={tempUsername}
                      onChange={(e) => setTempUsername(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          handleUsernameSave();
                        }
                        if (e.key === "Escape") {
                          handleUsernameCancel();
                        }
                      }}
                      className="border-b-2 border-indigo-300 focus:outline-none focus:border-indigo-600 text-2xl md:text-3xl font-bold text-gray-800 text-center bg-transparent min-w-0"
                      style={{
                        width: `${Math.max(tempUsername.length, 10)}ch`,
                      }}
                      autoFocus
                      disabled={isUpdating}
                      maxLength={20}
                    />
                    <button
                      onClick={handleUsernameSave}
                      disabled={isUpdating}
                      className="p-1 text-green-600 hover:text-green-800 transition-colors disabled:opacity-50"
                    >
                      {isUpdating ? (
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-green-600"></div>
                      ) : (
                        <Check className="w-4 h-4" />
                      )}
                    </button>
                    <button
                      onClick={handleUsernameCancel}
                      disabled={isUpdating}
                      className="p-1 text-red-600 hover:text-red-800 transition-colors disabled:opacity-50"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <>
                    <h1
                      className="text-2xl md:text-3xl font-bold text-gray-800 cursor-pointer hover:text-indigo-600 transition-colors"
                      onClick={handleUsernameEdit}
                    >
                      {profile.username}
                    </h1>
                    <button
                      className="p-1 text-gray-400 hover:text-indigo-600 transition-colors"
                      onClick={handleUsernameEdit}
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>

              <div className="flex items-center justify-center gap-3 flex-wrap">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold border ${getRoleColor(
                    profile.role
                  )}`}
                >
                  {profile.role.charAt(0).toUpperCase() + profile.role.slice(1)}
                </span>
                <div className="flex items-center gap-1">
                  <div
                    className={`w-2 h-2 rounded-full ${
                      profile.is_active ? "bg-green-400" : "bg-red-400"
                    }`}
                  ></div>
                  <span
                    className={`text-sm font-medium ${
                      profile.is_active ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {profile.is_active ? "Aktif" : "Nonaktif"}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Information Cards */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Contact Information */}
          <div className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-all duration-300">
            <h3 className="text-xl font-semibold text-gray-800 mb-6 flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <User className="w-4 h-4 text-blue-600" />
              </div>
              Informasi Kontak
            </h3>

            <div className="space-y-4">
              <div className="flex items-center gap-4 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <User className="w-5 h-5 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-500 font-medium">Username</p>
                  <p className="text-gray-800 font-semibold truncate">
                    {profile.username}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <Mail className="w-5 h-5 text-green-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-500 font-medium">Email</p>
                  <p className="text-gray-800 font-semibold break-words">
                    {profile.email}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Shield className="w-5 h-5 text-purple-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-500 font-medium">Role</p>
                  <p className="text-gray-800 font-semibold capitalize">
                    {profile.role}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Account Information */}
          <div className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-all duration-300">
            <h3 className="text-xl font-semibold text-gray-800 mb-6 flex items-center gap-2">
              <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
                <Calendar className="w-4 h-4 text-indigo-600" />
              </div>
              Informasi Akun
            </h3>

            <div className="space-y-4">
              <div className="flex items-center gap-4 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-blue-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-500 font-medium">
                    Tanggal Dibuat
                  </p>
                  <p className="text-gray-800 font-semibold">
                    {new Date(profile.created_at).toLocaleDateString("id-ID", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                  <p className="text-xs text-gray-400">
                    {new Date(profile.created_at).toLocaleTimeString("id-ID", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                  <Clock className="w-5 h-5 text-orange-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-500 font-medium">
                    Terakhir Update
                  </p>
                  <p className="text-gray-800 font-semibold">
                    {new Date(profile.updated_at).toLocaleDateString("id-ID", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                  <p className="text-xs text-gray-400">
                    {new Date(profile.updated_at).toLocaleTimeString("id-ID", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4 p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                <div
                  className={`w-10 h-10 ${
                    profile.is_active ? "bg-green-100" : "bg-red-100"
                  } rounded-lg flex items-center justify-center`}
                >
                  <div
                    className={`w-6 h-6 ${
                      profile.is_active ? "bg-green-500" : "bg-red-500"
                    } rounded-full flex items-center justify-center`}
                  >
                    <div
                      className={`w-2 h-2 ${
                        profile.is_active ? "bg-green-200" : "bg-red-200"
                      } rounded-full`}
                    ></div>
                  </div>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-500 font-medium">
                    Status Akun
                  </p>
                  <p
                    className={`font-semibold ${
                      profile.is_active ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {profile.is_active ? "Aktif" : "Nonaktif"}
                  </p>
                  <p className="text-xs text-gray-400">
                    {profile.is_active
                      ? "Akun dapat digunakan"
                      : "Akun dinonaktifkan"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
