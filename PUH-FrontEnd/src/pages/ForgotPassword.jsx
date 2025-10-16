import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Mail, ArrowRight, RotateCcw, Check } from "lucide-react";
import { useNotification } from "@/components/Notification";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const API_BASE_URL = import.meta.env.VITE_APP_API_BASE_URL;
  const navigate = useNavigate();
  const { showNotification } = useNotification();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setSuccess("");

    // Basic validation
    if (!email) {
      setError("Email wajib diisi");
      setIsLoading(false);
      return;
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Format email tidak valid");
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/forgot-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const res = await response.json();

      if (!response.ok)
        throw new Error(res.message || "Gagal mengirim email reset");

      if (res.status === "success") {
        setSuccess(
          "Link reset password telah dikirim ke email Anda. Silakan cek kotak masuk atau spam."
        );
        showNotification("Link reset password berhasil dikirim", "success");
      } else {
        throw new Error(res.message || "Terjadi kesalahan saat mengirim email");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(""), 4000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  useEffect(() => {
    if (success) {
      const timer = setTimeout(() => setSuccess(""), 4000);
      return () => clearTimeout(timer);
    }
  }, [success]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-4">
      {/* Background Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_40%,rgba(120,119,198,0.3),transparent_50%),radial-gradient(circle_at_80%_20%,rgba(255,255,255,0.15),transparent_50%),radial-gradient(circle_at_40%_80%,rgba(120,40,200,0.4),transparent_50%)] pointer-events-none"></div>

      <div className="relative w-full max-w-md">
        {/* Main Card */}
        <div className="bg-white/80 backdrop-blur-md rounded-2xl shadow-xl border border-gray-200/50 p-8 relative overflow-hidden">
          {/* Decorative Gradient */}
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-blue-500 to-purple-600"></div>

          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-emerald-500/25">
              <RotateCcw className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-3xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent mb-2">
              Lupa Password
            </h2>
            <p className="text-gray-500">
              Masukkan email Anda untuk menerima link reset password
            </p>
          </div>

          {/* massage */}
          <div className="absolute top-3 left-0 right-0 z-50 flex justify-center flex-col items-center space-y-2">
            <div
              className={`
      bg-red-50/95 backdrop-blur-sm border border-red-200/50 text-red-600
      px-4 py-3 rounded-xl text-sm shadow-lg flex items-center space-x-2
      transform transition-all duration-500 ease-out
      ${error ? "translate-y-0 opacity-100" : "-translate-y-10 opacity-0"}
    `}
            >
              <div className="w-2 h-2 bg-red-500 rounded-full flex-shrink-0"></div>
              <span className="flex-1">{error}</span>
              <button
                onClick={() => setError("")}
                className="text-red-400 hover:text-red-600 transition-colors ml-2 flex-shrink-0"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            <div
              className={`
      bg-green-50/95 backdrop-blur-sm border border-green-200/50 text-green-600
      px-4 py-3 rounded-xl text-sm shadow-lg flex items-center space-x-2
      transform transition-all duration-500 ease-out
      ${success ? "-translate-y-10 opacity-100" : "-translate-y-20 opacity-0"}
    `}
            >
              <div className="w-2 h-2 bg-green-500 rounded-full flex-shrink-0"></div>
              <span className="flex-1">{success}</span>
              <button
                onClick={() => setSuccess("")}
                className="text-green-400 hover:text-green-600 transition-colors ml-2 flex-shrink-0"
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
          </div>

          {/* Forgot Password Form */}
          {!success && (
            <form className="space-y-6">
              {/* Email Field */}
              <div className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <Mail className="w-5 h-5" />
                  </div>
                  <input
                    type="email"
                    name="email"
                    placeholder="Masukkan email Anda"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 bg-white/80 border border-gray-200/50 rounded-xl focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all duration-200"
                    required
                    disabled={isLoading}
                  />
                </div>
              </div>

              {/* Submit Button */}
              <button
                onClick={handleSubmit}
                className="w-full px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold rounded-xl hover:from-emerald-600 hover:to-teal-700 hover:scale-105 transform transition-all duration-200 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center space-x-2"
                disabled={isLoading}
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <>
                    <span>Kirim Link Reset</span>
                    <ArrowRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </form>
          )}

          {/* Success Actions */}
          {success && (
            <div className="space-y-4">
              <button
                onClick={() => navigate("/login")}
                className="w-full px-6 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold rounded-xl hover:from-emerald-600 hover:to-teal-700 hover:scale-105 transform transition-all duration-200 shadow-lg hover:shadow-xl flex items-center justify-center space-x-2"
              >
                <span>Kembali ke Login</span>
                <ArrowRight className="w-5 h-5" />
              </button>

              <button
                onClick={() => {
                  setSuccess("");
                  setEmail("");
                }}
                className="w-full px-6 py-3 bg-white/80 border border-gray-200/50 text-gray-700 font-semibold rounded-xl hover:bg-gray-50/80 hover:scale-105 transform transition-all duration-200 shadow-sm hover:shadow-md flex items-center justify-center space-x-2"
              >
                <RotateCcw className="w-5 h-5" />
                <span>Kirim Ulang</span>
              </button>
            </div>
          )}

          <p className="mt-8 text-center text-gray-600 text-sm">
            Ingat password Anda?{" "}
            <button
              onClick={() => navigate("/login")}
              className="text-emerald-600 font-semibold hover:text-emerald-700 hover:underline transition-colors duration-200"
            >
              Login
            </button>
          </p>
        </div>

        {/* Floating Elements */}
        <div className="absolute -top-4 -right-4 w-24 h-24 bg-gradient-to-br from-emerald-400 to-blue-500 rounded-full opacity-20 blur-xl pointer-events-none"></div>
        <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-gradient-to-br from-blue-400 to-emerald-500 rounded-full opacity-20 blur-xl pointer-events-none"></div>
      </div>
    </div>
  );
};

export default ForgotPassword;
