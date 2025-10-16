// components/ProtectedRoute.jsx
import React from "react";
import { Navigate } from "react-router-dom";
import { useNotification } from "@/components/Notification";

const ProtectedRoute = ({ children, allowedRoles }) => {
  const token = localStorage.getItem("auth_token");
  const userData = JSON.parse(localStorage.getItem("user_data"));
  const { showNotification } = useNotification();

  // if (userData) {
  //   // console.log("Role user:", userData.role);
  //   showNotification("berhasil login", "succes");
  // } else {
  //   // console.log("Belum login / data kosong");
  //   showNotification("belum login", "error");
  // }
  // user_data disimpan waktu login, berisi { id, username, email, role }

  // if (!token) {
  // return <Navigate to="/login" replace />;
  // }

  // Kalau ada allowedRoles dan role user tidak termasuk, redirect
  if (allowedRoles && !allowedRoles.includes(userData?.role)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default ProtectedRoute;
