import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";

export default function RequireAuth() {
  const token = localStorage.getItem("token");
  const location = useLocation();

  // Allow registration and login for all
  if (location.pathname === "/login" || location.pathname === "/register" || location.pathname === "/") {
    return <Outlet />;
  }

  // If not logged in, redirect to login
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // If logged in, show the nested route
  return <Outlet />;
}
