import React, { useState, useEffect, useRef } from "react";
import { LogOut, User, ChevronDown, Menu, Settings } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Header = ({ label, onSidebarToggle, isMobile, sidebarOpen }) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const API_BASE_URL = import.meta.env.VITE_APP_API_BASE_URL;
  const [profile, setProfile] = useState(null);
  const navigate = useNavigate();

  // Ambil user dari API
  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    if (!token) return;

    fetch(`${API_BASE_URL}/api/v2/profile`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((result) => {
        setProfile(result.data || null);
        // console("header : ".profile);
      })
      .catch((err) => {
        console.error("Error fetch profile:", err);
        setProfile(null);
      });
  }, []);

  const token = localStorage.getItem("auth_token");
  const isLoggedIn = token && profile;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // const handleLogout = async () => {
  //   try {
  //     const token = localStorage.getItem("auth_token");
  //     if (!token) {
  //       window.location.href = "/login";
  //       return;
  //     }

  //     await fetch(`${API_BASE_URL}/api/logout`, {
  //       method: "POST",
  //       headers: {
  //         Authorization: `Bearer ${token}`,
  //         "Content-Type": "application/json",
  //       },
  //     });

  //     localStorage.removeItem("                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    ");
  //     localStorage.removeItem("user_data");
  //     window.location.href = "/login";
  //   } catch (error) {
  //     console.error("Logout error:", error);
  //     localStorage.removeItem("auth_token");
  //     localStorage.removeItem("user_data");
  //     window.location.href = "/login";
  //   }
  // };

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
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

  return (
    <header className="bg-white shadow-sm border-b border-gray-200/80 backdrop-blur-sm sticky top-0 z-30 h-18">
      <div className="flex items-center justify-between px-4 lg:px-6 py-2">
        {/* Left Section: Sidebar Toggle + Page Title */}
        <div className="flex items-center space-x-4">
          {/* Sidebar Toggle Button */}
          {onSidebarToggle && isLoggedIn && (
            <button
              onClick={onSidebarToggle}
              className="p-2.5 rounded-xl bg-gray-100/80 text-gray-600 hover:bg-gray-200 hover:text-gray-800 transition-all duration-200 border border-gray-200/50"
              title={
                isMobile
                  ? "Open Menu"
                  : sidebarOpen
                  ? "Collapse Sidebar"
                  : "Expand Sidebar"
              }
            >
              <Menu size={18} />
            </button>
          )}

          {/* Page Title */}
          <div className="flex flex-col">
            <h1 className="text-xl lg:text-2xl font-bold text-gray-800 tracking-tight">
              {label || "Dashboard"}
            </h1>
            <p className="text-sm text-gray-500 hidden sm:block">
              {new Date().toLocaleDateString("id-ID", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
        </div>

        {/* Right Section: Profile Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={toggleDropdown}
            className="flex items-center space-x-3 px-3 py-2 rounded-xl hover:bg-gray-50/80 transition-all duration-200 border border-transparent hover:border-gray-200/50"
          >
            {/* Avatar */}
            <div className="relative">
              <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center shadow-sm">
                <span className="text-white font-semibold text-sm">
                  {getInitials(profile?.username)}
                </span>
              </div>
              {isLoggedIn ? (
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-400 border-2 border-white rounded-full"></div>
              ) : (
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-red-600 border-2 border-white rounded-full"></div>
              )}
            </div>

            {/* User Info - Hidden on mobile */}
            <div className="hidden sm:block text-left">
              <p className="text-sm font-semibold text-gray-700 leading-tight">
                {profile?.username || "Guest"}
              </p>
              <p className="text-xs text-gray-500 capitalize leading-tight">
                {profile?.role || "user"}
              </p>
            </div>

            {/* Chevron */}
            <ChevronDown
              className={`h-4 w-4 text-gray-500 transition-all duration-200 ${
                isDropdownOpen ? "rotate-180 text-gray-700" : ""
              }`}
            />
          </button>

          {/* Dropdown Menu */}
          {isDropdownOpen && (
            <div className="absolute right-0 mt-3 w-72 bg-white rounded-xl shadow-xl border border-gray-200/50 py-2 z-50 backdrop-blur-sm">
              {/* Profilee Header */}
              <div className="px-4 py-3 bg-gradient-to-r from-blue-50 to-blue-100/50 mx-2 rounded-lg mb-2">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center shadow-sm">
                    <span className="text-white font-bold text-lg">
                      {getInitials(profile?.username)}
                    </span>
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-gray-900 leading-tight">
                      {profile?.username || "Guest"}
                    </p>
                    <p className="text-xs text-gray-600 leading-tight mb-1">
                      {profile?.email || "not logged in yet"}
                    </p>
                    {isLoggedIn ? (
                      <div className="flex items-center space-x-1">
                        <div className="w-2 h-2 bg-emerald-400 rounded-full"></div>
                        <span className="text-xs text-emerald-600 font-medium">
                          Online
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs text-gray-400 font-medium">
                        Offline
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Menu Items */}
              <div className="py-1">
                {isLoggedIn ? (
                  <>
                    <button
                      onClick={() => {
                        setIsDropdownOpen(false);
                        // window.location.href = "/profile";
                        navigate("/profile");
                      }}
                      className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-blue-50 transition-all duration-200 flex items-center space-x-3 mx-2 rounded-lg"
                    >
                      <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                        <User className="h-4 w-4 text-blue-600" />
                      </div>
                      <div>
                        <span className="font-medium">Profil Saya</span>
                        <p className="text-xs text-gray-500">
                          Kelola informasi akun
                        </p>
                      </div>
                    </button>

                    <hr className="my-2 border-gray-100 mx-2" />

                    <button
                      onClick={() => {
                        setIsDropdownOpen(false);
                        // handleLogout();
                        navigate("/logout");
                      }}
                      className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-all duration-200 flex items-center space-x-3 mx-2 rounded-lg"
                    >
                      <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                        <LogOut className="h-4 w-4 text-red-600" />
                      </div>
                      <div>
                        <span className="font-medium">Keluar</span>
                        <p className="text-xs text-red-500">Logout dari akun</p>
                      </div>
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => {
                      setIsDropdownOpen(false);
                      // window.location.href = "/login";
                      navigate("/logout");
                    }}
                    className="w-full text-left px-4 py-2.5 text-sm text-blue-600 hover:bg-blue-50 transition-all duration-200 flex items-center space-x-3 mx-2 rounded-lg"
                  >
                    <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                      <User className="h-4 w-4 text-blue-600" />
                    </div>
                    <div>
                      <span className="font-medium">Login</span>
                      <p className="text-xs text-blue-500">
                        Masuk ke akun Anda
                      </p>
                    </div>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
