import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";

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
  const [username,setUsername] = useState("");
  const navigate = useNavigate();

  // Role check on mount
  useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (!userStr) {
      navigate("/login");
      return;
    }
    const user = JSON.parse(userStr);
    console.log(user);
    setUsername(user.username);
    console.log(user.username);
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
      

          // 1. Create course
          const res = await axios.post(
              "/api/Courses",
              {
                  title: form.title,
                  description: form.description,
                  isPublished: form.isPublished
                //   createdBy: username
                },
                {
                    baseURL: API_BASE_URL,
                    headers: { Authorization: `Bearer ${token}` },
                }
            );
        
            const courseId = res.data.courseId;


      // 2. Auto-enroll creator
      if (userId) {
        await axios.post(
          "/api/Enrollment",
          {
            courseId: courseId,
            userId: userId,
            status: "started"
            
          },
          {
            baseURL: "https://localhost:7159",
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
      <div className="text-center pt-16 text-red-700 text-xl">
        You do not have permission to create courses.<br />
        Redirecting to dashboard...
      </div>
    );
  }

  // Wait for role check before rendering form
  if (allowed === null) return <div className="text-center pt-20">Checking permissions...</div>;

  // Main form
  return (
    <div className="max-w-xl mx-auto p-8 bg-white rounded shadow mt-10">
      <h1 className="text-2xl font-bold mb-8">Create New Course</h1>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="title" className="block font-medium mb-1">
            Title
          </label>
          <input
            id="title"
            type="text"
            value={form.title}
            onChange={handleChange}
            className="w-full px-3 py-2 border rounded"
            required
          />
        </div>
        <div>
          <label htmlFor="description" className="block font-medium mb-1">
            Description
          </label>
          <textarea
            id="description"
            value={form.description}
            onChange={handleChange}
            className="w-full px-3 py-2 border rounded"
            required
          />
        </div>
        <div className="flex items-center">
          <input
            id="isPublished"
            type="checkbox"
            checked={form.isPublished}
            onChange={handleChange}
            className="mr-2"
          />
          <label htmlFor="isPublished">Publish immediately</label>
        </div>
        {error && <div className="mb-2 text-red-600">{error}</div>}
        {success && <div className="mb-2 text-green-600">{success}</div>}
        <button
          type="submit"
          className="block w-full bg-blue-600 text-white font-bold py-2 rounded hover:bg-blue-700"
          disabled={loading}
        >
          {loading ? "Creating..." : "Create Course"}
        </button>
      </form>
    </div>
  );
}
