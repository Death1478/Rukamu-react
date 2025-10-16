import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "@/pages/Home";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Dashboard from "@/pages/Dashboard";
import ContentEdit from "@/pages/ContentEdit";
import ContentUpload from "@/pages/ContentUpload";
import ContentManage from "@/pages/ContentManage";
import Analytics from "@/pages/Analytics";
import Categories from "@/pages/Categories";
import LoginSuccess from "@/pages/LoginSuccess";
import Profil from "@/pages/Profile";
import Transactions from "@/pages/Transactions";
import Settings from "@/pages/Settings";
import SetPassword from "@/pages/SetPassword";
import ForgotPassword from "@/pages/ForgotPassword";
import ResetPassword from "@/pages/ResetPassword";
import ServiceProduct from "@/pages/ServiceProduct";
import Logout from "@/pages/Logout";
import Header from "@/components/Header";
import Sidebar from "@/components/Sidebar";
import ProtectedRoute from "@/components/ProtectedRoute";
import MaintenanceWrapper from "@/components/MaintenanceWrapper";
import { useNavigate } from "react-router-dom";
import ProductEdit from "./pages/ProductEdit";

// CORRECTED: Main Layout yang benar-benar render children
function MainLayout({ children, pageTitle = "Dashboard" }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const token = localStorage.getItem("auth_token");
  const [midtransKey, setMidtransKey] = useState(null);
  const API_BASE_URL = import.meta.env.VITE_APP_API_BASE_URL;
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("auth_token");
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`${API_BASE_URL}/api/user`, {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        });

        if (!res.ok) {
          navigate("/logout");
        }
      } catch (err) {
        console.error("Auth check gagal:", err);
        navigate("/logout");
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [API_BASE_URL]);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/payment-token`)
      .then((res) => res.json())
      .then((result) => {
        setMidtransKey(result.data.client_key);
      });
  }, []);

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://app.sandbox.midtrans.com/snap/snap.js";
    script.setAttribute("data-client-key", midtransKey);
    script.async = true;
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  // Check screen size and set responsive behavior
  useEffect(() => {
    const checkScreenSize = () => {
      const mobile = window.innerWidth < 1024; // lg breakpoint
      setIsMobile(mobile);

      // Auto-close sidebar on mobile, auto-open on desktop
      if (mobile) {
        setSidebarOpen(false);
      } else {
        setSidebarOpen(true);
      }
    };

    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);
    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  useEffect(() => {
    if (token) {
      // console.log("Mencatat kunjungan halaman");
      fetch(`${import.meta.env.VITE_APP_API_BASE_URL}/api/v2/visits`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      }).catch((err) => console.error("Gagal mencatat kunjungan:", err));
    }
  }, [token]);

  const childrenWithProps = React.cloneElement(children, {
    sidebarOpen,
    isMobile,
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sidebar */}
      {token && (
        <>
          <Sidebar
            isOpen={sidebarOpen}
            onToggle={toggleSidebar}
            isMobile={isMobile}
          />

          {/* Mobile Overlay */}
          {isMobile && sidebarOpen && (
            <div
              className="fixed inset-0 bg-black/50 z-40 lg:hidden"
              onClick={toggleSidebar}
            />
          )}
        </>
      )}

      {/* Main Content Area */}
      <div
        className={`
        min-h-screen transition-all duration-300 ease-in-out
        ${
          isMobile
            ? "ml-0"
            : sidebarOpen && token
            ? "ml-64"
            : token
            ? "ml-16"
            : "ml-0"
        }
      `}
      >
        {/* Header */}
        <Header
          label={pageTitle}
          onSidebarToggle={toggleSidebar}
          isMobile={isMobile}
          sidebarOpen={sidebarOpen}
        />

        <main className="relative z-10 bg-gray-50 min-h-[calc(100vh-4rem)]">
          <div>
            {/* RENDER CHILDREN - INI YANG PENTING! */}
            {childrenWithProps}
          </div>
        </main>
      </div>
    </div>
  );
}

// Auth Layout
function AuthLayout({ children }) {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {children}
    </div>
  );
}

const withLayout = (Layout, Component, pageTitle) => {
  return (
    <Layout pageTitle={pageTitle}>
      <Component />
    </Layout>
  );
};

function App() {
  // Protected routes with page titles
  const protectedRoutes = [
    { path: "/", element: Dashboard, roles: null, title: "Dashboard" },
    { path: "/dashboard", element: Dashboard, roles: null, title: "Dashboard" },
    {
      path: "/dashboard/category/:slug",
      element: Dashboard,
      roles: null,
      title: "Dashboard - Kategori",
    },
    {
      path: "/profile",
      element: Profil,
      roles: ["admin", "user"],
      title: "Profil Saya",
    },
    {
      path: "/transactions",
      element: Transactions,
      roles: ["admin", "user"],
      title: "Transactions",
    },
    {
      path: "/upload",
      element: ContentUpload,
      roles: ["admin"],
      title: "Upload Konten",
    },
    {
      path: "/edit/:id",
      element: ContentEdit,
      roles: ["admin"],
      title: "Edit Konten",
    },
    {
      path: "/productedit/:id",
      element: ProductEdit,
      roles: ["admin"],
      title: "Edit Product",
    },
    {
      path: "/manage",
      element: ContentManage,
      roles: ["admin"],
      title: "Kelola Konten",
    },
    {
      path: "/analytics",
      element: Analytics,
      roles: ["admin"],
      title: "Analisa",
    },
    {
      path: "/categories",
      element: Categories,
      roles: ["admin"],
      title: "Kategori",
    },
    {
      path: "/settings",
      element: Settings,
      roles: ["admin"],
      title: "Pengaturan",
    },
    {
      path: "/service-product",
      element: ServiceProduct,
      roles: ["admin", "user"],
      title: "Service & Product",
    },
  ];

  // const protectedRoutes = [
  //   { path: "/", element: Dashboard, roles: null, title: "Dashboard" },
  //   { path: "/dashboard", element: Dashboard, roles: null, title: "Dashboard" },
  //   {
  //     path: "/dashboard/category/:id",
  //     element: Dashboard,
  //     roles: null,
  //     title: "Dashboard - Kategori",
  //   },
  //   {
  //     path: "/profile",
  //     element: Profil,
  //     roles: ["admin", "user"],
  //     title: "Profil Saya",
  //   },
  //   {
  //     path: "/transactions",
  //     element: Transactions,
  //     roles: null,
  //     title: "Transactions",
  //   },
  //   {
  //     path: "/upload",
  //     element: ContentUpload,
  //     roles: null,
  //     title: "Upload Konten",
  //   },
  //   {
  //     path: "/edit/:id",
  //     element: ContentEdit,
  //     roles: null,
  //     title: "Edit Konten",
  //   },
  //   {
  //     path: "/manage",
  //     element: ContentManage,
  //     roles: null,
  //     title: "Kelola Konten",
  //   },
  //   { path: "/analytics", element: Analytics, roles: null, title: "Analisa" },
  //   {
  //     path: "/categories",
  //     element: Categories,
  //     roles: null,
  //     title: "Kategori",
  //   },
  //   { path: "/settings", element: Settings, roles: null, title: "Pengaturan" },
  // ];

  return (
    <Router>
      <Routes>
        {/* Auth Routes */}
        <Route path="/login" element={withLayout(AuthLayout, Login)} />
        <Route path="/register" element={withLayout(AuthLayout, Register)} />
        <Route path="/login-success" element={<LoginSuccess />} />
        <Route path="/logout" element={<Logout />} />
        <Route
          path="/set-password"
          element={withLayout(AuthLayout, SetPassword)}
        />
        <Route
          path="/forgot-password"
          element={withLayout(AuthLayout, ForgotPassword)}
        />
        <Route
          path="/reset-password"
          element={withLayout(AuthLayout, ResetPassword)}
        />

        {/* Protected Routes dalam MaintenanceWrapper */}
        <Route element={<MaintenanceWrapper />}>
          {protectedRoutes.map(({ path, element: Component, roles, title }) => (
            <Route
              key={path}
              path={path}
              element={
                <ProtectedRoute allowedRoles={roles}>
                  {withLayout(MainLayout, Component, title)}
                </ProtectedRoute>
              }
            />
          ))}
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
