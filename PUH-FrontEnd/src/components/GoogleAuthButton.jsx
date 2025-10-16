import React from "react";
import { FcGoogle } from "react-icons/fc";

const GoogleAuthButton = ({ text }) => {
  const API_BASE_URL = import.meta.env.VITE_APP_API_BASE_URL;
  const handleGoogleLogin = () => {
    // arahkan ke backend Laravel endpoint
    window.location.href = `${API_BASE_URL}/auth/google/redirect`;
  };

  return (
    <button
      onClick={handleGoogleLogin}
      className="w-full flex items-center justify-center gap-2 bg-white border border-gray-300 rounded-lg px-4 py-2 shadow hover:bg-gray-50 transition"
    >
      <FcGoogle size={22} />
      <span className="text-gray-700 font-medium">{text}</span>
    </button>
  );
};

export default GoogleAuthButton;
