import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import { Button } from "../ui/button";

export default function CreateCoursePage() {
  const [form, setForm] = useState({
    title: "",
    description: "",
    isPublished: false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [allowed, setAllowed] = useState<null | boolean>(null);
  const [username, setUsername] = useState("");
  const navigate = useNavigate();

  // Role check on mount
  useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (!userStr) {
      navigate("/login");
      return;
    }
    const user = JSON.parse(userStr);
    setUsername(user.username);
    const roles: string[] = user.roles;
    if (roles && (roles.includes("admin") || roles.includes("instructor"))) {
      setAllowed(true);
    } else {
      setAllowed(false);
      setTimeout(() => navigate("/dashboard"), 2000);
    }
  }, [navigate]);

  // Input change
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [id]: type === "checkbox" ? checked : value,
    }));
  };

  // Form submit
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const token = localStorage.getItem("token");
      const userStr = localStorage.getItem("user");
      const userId = userStr ? JSON.parse(userStr).userId : null;
      const res = await axios.post(
        "/api/Courses",
        {
          title: form.title,
          description: form.description,
          isPublished: form.isPublished,
        },
        {
          baseURL: API_BASE_URL,
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const courseId = res.data.courseId;
      // Auto-enroll creator
      if (userId) {
        await axios.post(
          "/api/Enrollment",
          {
            courseId: courseId,
            userId: userId,
            status: "started"
          },
          {
            baseURL: API_BASE_URL,
            headers: { Authorization: `Bearer ${token}` },
          }
        );
      }
      setSuccess("Course created and you are enrolled! Redirecting...");
      setTimeout(() => navigate(`/courses/${courseId}`), 1200);
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
        err?.response?.data ||
        "Could not create course."
      );
    } finally {
      setLoading(false);
    }
  };

  // Access denied
  if (allowed === false) {
    return (
      <div className="text-center pt-16 text-red-700 dark:text-red-400 text-xl">
        You do not have permission to create courses.<br />
        Redirecting to dashboard...
      </div>
    );
  }

  // Wait for role check before rendering form
  if (allowed === null) return <div className="text-center pt-20">Checking permissions...</div>;

  // Main form
  return (
    <div className="w-full mx-8  mt-10">
      <h1 className="text-2xl font-bold mb-6">Create New Course</h1>
      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-zinc-900 rounded-2xl border border-gray-200 dark:border-zinc-800 shadow-md p-8 space-y-6"
      >
        {/* Course Title */}
        <div>
          <label htmlFor="title" className="block font-medium mb-2 text-gray-800 dark:text-gray-100">
            Course Title
          </label>
          <input
            id="title"
            type="text"
            value={form.title}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded bg-white dark:bg-zinc-800 text-gray-900 dark:text-gray-100"
            placeholder="Enter course title"
            required
          />
        </div>
        {/* Description */}
        <div>
          <label htmlFor="description" className="block font-medium mb-2 text-gray-800 dark:text-gray-100">
            Course Description
          </label>
          <textarea
            id="description"
            value={form.description}
            onChange={handleChange}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded bg-white dark:bg-zinc-800 text-gray-900 dark:text-gray-100"
            placeholder="Provide a detailed overview of what students will learn in this course."
            required
          />
        </div>
        {/* Publish checkbox */}
        <div className="flex items-center pt-2">
          <input
            id="isPublished"
            type="checkbox"
            checked={form.isPublished}
            onChange={handleChange}
            className="mr-2"
          />
          <label htmlFor="isPublished" className="text-gray-800 dark:text-gray-100">Publish immediately</label>
        </div>
        {/* Error/success */}
        {error && <div className="mb-2 text-red-600 dark:text-red-400">{error}</div>}
        {success && <div className="mb-2 text-green-600 dark:text-green-400">{success}</div>}
        {/* Submit */}
        <div className="flex justify-end pt-3">
          <Button
            type="submit"
            className="px-4 py-2 rounded bg-green-600 text-white font-bold hover:bg-green-700 disabled:opacity-80"
            disabled={loading}
          >
            {loading ? "Creating..." : "Create Course"}
          </Button>
        </div>
      </form>
    </div>
  );
}
