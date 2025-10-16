import React, { useEffect, useState } from "react";
import {
  Home,
  Upload,
  FileImage,
  Tag,
  TrendingUp,
  ChevronRight,
  SquareUser,
  Menu,
  X,
  WalletCards,
  Settings,
  Mail,
  Phone,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import logo from "@/assets/logo.png";
import titleLogo from "@/assets/title-logo.png";

const SIDEBAR_ITEMS = [
  {
    id: "dashboard",
    label: "Dashboard",
    icon: Home,
    path: "/dashboard",
    roles: ["user", "admin", "guest"],
    hasSubmenu: true,
  },
  {
    id: "upload",
    label: "Upload Content",
    icon: Upload,
    path: "/upload",
    roles: ["admin"],
  },
  {
    id: "manage",
    label: "Manage Content",
    icon: FileImage,
    path: "/manage",
    roles: ["admin"],
  },
  {
    id: "categories",
    label: "Categories",
    icon: Tag,
    path: "/categories",
    roles: ["admin"],
  },
  {
    id: "analytics",
    label: "Analytics",
    icon: TrendingUp,
    path: "/analytics",
    roles: ["admin"],
  },
  {
    id: "transactions",
    label: "Transactions",
    icon: WalletCards,
    path: "/transactions",
    roles: ["user", "admin"],
  },
  {
    id: "profile",
    label: "Profile",
    icon: SquareUser,
    path: "/profile",
    roles: ["user", "admin"],
  },
  {
    id: "settings",
    label: "Settings",
    icon: Settings,
    path: "/settings",
    roles: ["admin"],
  },
];

const Sidebar = ({ isOpen = true, onToggle = () => {}, isMobile = false }) => {
  // REAL React Router hooks
  const navigate = useNavigate();
  const location = useLocation();
  const [contact, setContact] = useState({
    admin_email: "",
    admin_whatsapp: "",
  });

  // Get user role from localStorage
  const getUserData = () => {
    try {
      return JSON.parse(localStorage.getItem("user_data")) || {};
    } catch (error) {
      return {};
    }
  };

  const userData = getUserData();
  const role = userData?.role || "guest";

  const filteredItems = SIDEBAR_ITEMS.filter((item) =>
    item.roles.includes(role)
  );

  const [categories, setCategories] = useState([]);
  const [openDashboard, setOpenDashboard] = useState(false);

  useEffect(() => {
    const API_BASE_URL = import.meta.env.VITE_APP_API_BASE_URL;
    const token = localStorage.getItem("auth_token");

    if (token) {
      fetch(`${API_BASE_URL}/api/v2/category-tag`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })
        .then((res) => res.json())
        .then((result) => {
          if (result.data.categories && Array.isArray(result.data.categories)) {
            setCategories(result.data.categories);
          }
        })
        .catch((err) => {
          console.error("Error fetch categories:", err);
        });
    }
  }, []);

  const handleNavigate = (path) => {
    navigate(path);
    if (isMobile && isOpen) {
      onToggle();
    }
  };

  useEffect(() => {
    fetch(`${import.meta.env.VITE_APP_API_BASE_URL}/api/v2/contact`)
      .then((res) => res.json())
      .then((result) => {
        if (result.status === "success" && result.data) {
          setContact({
            admin_email: result.data.admin_email,
            admin_whatsapp: result.data.admin_whatsapp,
          });
        }
      })
      .catch((err) => console.error("Gagal fetch kontak admin:", err));
  }, []);

  return (
    <>
      {/* Mobile Overlay */}
      {isMobile && isOpen && (
        <div className="fixed inset-0 bg-black/50 z-40" onClick={onToggle} />
      )}

      {/* Sidebar */}
      <div
        className={`
        ${
          isMobile
            ? `fixed left-0 top-0 z-50 transform transition-transform duration-300 ${
                isOpen ? "translate-x-0" : "-translate-x-full"
              }`
            : `fixed left-0 top-0 z-20 transition-all duration-300 ${
                isOpen ? "w-64" : "w-16"
              }`
        }
        h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 shadow-2xl border-r border-slate-700/50
        ${isMobile ? "w-64" : ""}
        flex flex-col
      `}
      >
        {/* Header */}
        <div className="relative border-b border-slate-700/50 flex-shrink-0 h-18">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-purple-200"></div>
          <div className="relative px-4 py-4 flex items-center justify-between">
            {/* Logo and Title */}
            <div
              className={`flex items-center space-x-3 transition-opacity duration-300 ${
                !isOpen && !isMobile ? "opacity-0" : "opacity-100"
              }`}
            >
              <img
                src={logo}
                alt="RUKAMU Logo"
                className="w-6 h-9 align-center"
              />
              {(isOpen || isMobile) && (
                <div>
                  <img
                    src={titleLogo}
                    alt="RUKAMU Title Logo"
                    className="h-5 align-center"
                  />
                  <p
                    className="montserrat text-[10px] sm:text-xs md:text-sm lg:text-sm whitespace-nowrap "
                    style={{ color: "#002087" }}
                  >
                    Ruang Kreatif Multimedia
                  </p>
                </div>
              )}
            </div>

            {/* Toggle Button - Mobile Only */}
            {isMobile && (
              <button
                onClick={onToggle}
                className="p-2 rounded-lg bg-slate-800/50 text-slate-300 hover:bg-slate-700/50 hover:text-white transition-all duration-200"
              >
                <X size={18} />
              </button>
            )}

            {/* Collapsed Logo - Desktop Only */}
            {!isOpen && !isMobile && (
              <div className="absolute inset-0 flex items-center justify-center">
                <img
                  src={logo}
                  alt="RUKAMU Logo"
                  className="w-6 h-9 align-center"
                />
                {/* <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center shadow-lg"> */}
                {/* <span className="text-white font-bold text-sm">P</span> */}
                {/* </div> */}
              </div>
            )}
          </div>
        </div>

        {/* Navigation - Takes up remaining space */}
        <nav className="flex-1 overflow-y-auto py-4 px-2 scrollbar-hide">
          <div className="space-y-1">
            {filteredItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                location.pathname === item.path ||
                (item.path === "/dashboard" &&
                  location.pathname.startsWith("/dashboard"));

              if (item.id === "dashboard" && item.hasSubmenu) {
                return (
                  <div key={item.id} className="space-y-1">
                    {/* Dashboard Main Item */}
                    <div
                      className={`group flex items-center justify-between rounded-xl transition-all duration-200 cursor-pointer
                        ${
                          isActive
                            ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/25"
                            : "text-slate-300 hover:bg-slate-800/50 hover:text-white"
                        }`}
                    >
                      <div
                        onClick={() => handleNavigate("/dashboard")}
                        className={`flex items-center flex-1 px-3 py-3 ${
                          !isOpen && !isMobile ? "justify-center" : ""
                        }`}
                        title={!isOpen && !isMobile ? item.label : ""}
                      >
                        <Icon
                          className={`${
                            !isOpen && !isMobile ? "w-5 h-5" : "w-5 h-5 mr-3"
                          } transition-all duration-200`}
                        />
                        {(isOpen || isMobile) && (
                          <span className="font-medium text-sm">
                            {item.label}
                          </span>
                        )}
                      </div>

                      {/* Submenu Toggle - Only show when expanded */}
                      {(isOpen || isMobile) && (
                        <div
                          onClick={() => setOpenDashboard(!openDashboard)}
                          className="p-1 mr-2 rounded-lg hover:bg-white/10 transition-colors"
                        >
                          <ChevronRight
                            size={16}
                            className={`transform transition-transform duration-300 ${
                              openDashboard ? "rotate-90" : "rotate-0"
                            }`}
                          />
                        </div>
                      )}
                    </div>

                    {/* Submenu */}
                    {openDashboard && (isOpen || isMobile) && (
                      <div className="ml-4 space-y-1 border-l-2 border-slate-700/50 pl-3">
                        <button
                          onClick={() => handleNavigate("/dashboard")}
                          className={`w-full py-2 px-3 text-left text-xs rounded-lg transition-all duration-200 flex items-center
                            ${
                              location.pathname === "/dashboard"
                                ? "bg-blue-500/20 text-blue-300 font-medium border border-blue-500/30"
                                : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
                            }`}
                        >
                          <span className="w-2 h-2 bg-current rounded-full mr-2 opacity-60"></span>
                          Semua Produk
                        </button>
                        {categories.map((cat) => {
                          const isActiveCategory =
                            location.pathname ===
                            `/dashboard/category/${cat.slug}`;
                          return (
                            <button
                              key={cat.id}
                              onClick={() =>
                                handleNavigate(
                                  `/dashboard/category/${cat.slug}`
                                )
                              }
                              className={`w-full py-2 px-3 text-left text-xs rounded-lg transition-all duration-200 flex items-center
                                ${
                                  isActiveCategory
                                    ? "bg-blue-500/20 text-blue-300 font-medium border border-blue-500/30"
                                    : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
                                }`}
                            >
                              <span className="w-2 h-2 bg-current rounded-full mr-2 opacity-60"></span>
                              {cat.name}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              }

              // Regular menu items
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigate(item.path)}
                  className={`group w-full flex items-center rounded-xl transition-all duration-200 
                    ${
                      location.pathname === item.path
                        ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg shadow-blue-500/25"
                        : "text-slate-300 hover:bg-slate-800/50 hover:text-white"
                    } 
                    ${
                      !isOpen && !isMobile
                        ? "px-3 py-3 justify-center"
                        : "px-3 py-3"
                    }`}
                  title={!isOpen && !isMobile ? item.label : ""}
                >
                  <Icon
                    className={`${
                      !isOpen && !isMobile ? "w-5 h-5" : "w-5 h-5 mr-3"
                    } transition-all duration-200`}
                  />
                  {(isOpen || isMobile) && (
                    <>
                      <span className="font-medium text-sm">{item.label}</span>
                      {location.pathname === item.path && (
                        <div className="ml-auto w-2 h-2 bg-white rounded-full animate-pulse"></div>
                      )}
                    </>
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        {/* Admin Contact Info - Fixed at Bottom */}
        <div className="flex-shrink-0 px-4 py-3 border-t border-slate-700/50 bg-slate-900/50">
          {isOpen || isMobile ? (
            <div className="text-xs text-slate-400 space-y-1">
              <p className="font-semibold text-slate-300">Contact</p>
              <p>
                Email:{" "}
                <a
                  href={`mailto:${contact.admin_email}`}
                  className="text-blue-400 hover:underline"
                >
                  {contact.admin_email || "admin@example.com"}
                </a>
              </p>
              <p>
                WhatsApp:{" "}
                <a
                  href={`https://wa.me/${contact.admin_whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-green-400 hover:underline"
                >
                  {contact.admin_whatsapp || "+62 812-3456-7890"}
                </a>
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center space-y-4 text-slate-400 text-xs">
              <a
                href={`mailto:${contact.admin_email}`}
                className="hover:text-blue-400 transition-colors"
                title="Email Admin"
              >
                <Mail className="w-4 h-4"/>
              </a>
              <a
                href={`https://wa.me/${contact.admin_whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-green-400 transition-colors"
                title="WhatsApp Admin"
              >
                <Phone className="w-4 h-4"/>
              </a>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Sidebar;
