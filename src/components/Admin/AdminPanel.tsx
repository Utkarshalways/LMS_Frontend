// AdminPanel.tsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminCoursesSection from "./CoursesManagement";
import AdminUsersSection from "./UsersManagement";

export default function AdminPanel() {
  const [allowed, setAllowed] = useState<null | boolean>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (!userStr) {
      navigate("/login");
      return;
    }
    const user = JSON.parse(userStr);
    const roles: string[] = user.roles;
    if (roles && roles.includes("admin")) {
      setAllowed(true);
    } else {
      setAllowed(false);
      setTimeout(() => navigate("/dashboard"), 2000);
    }
  }, [navigate]);

  if (allowed === false) {
    return (
      <div className="text-center pt-20 text-red-700 text-lg">
        You are not authorized to view this page.<br />Redirecting...
      </div>
    );
  }

  if (allowed === null) {
    return <div className="text-center pt-20">Checking permissions...</div>;
  }

  return (
    <div className="max-w-5xl mx-auto bg-white dark:bg-zinc-900 rounded-2xl shadow p-8 mt-10 border border-gray-200 dark:border-zinc-800">
      <h1 className="text-3xl font-bold mb-8 text-gray-900 dark:text-gray-100">Admin Panel</h1>
      <AdminCoursesSection />
      <AdminUsersSection />
    </div>
  );
}
