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

  // Render the admin controls below:
  return (
    <div className="max-w-5xl mx-auto bg-white rounded shadow p-8 mt-10">
      <h1 className="text-3xl font-bold mb-8">Admin Panel</h1>
      {/* Add sections for Courses, Users, etc. */}
      <AdminCoursesSection />
      <AdminUsersSection />
    </div>
  );
}
