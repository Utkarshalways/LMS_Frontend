import React, { useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";

export default function CreateModulePage() {
  const { courseId } = useParams<{ courseId: string }>();
  const [form, setForm] = useState({ title: "", description: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm(f => ({ ...f, [e.target.id]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      const token = localStorage.getItem("token");
      await axios.post(`${API_BASE_URL}/api/module`, {
        courseId: Number(courseId),
        title: form.title,
        description: form.description,
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSuccess("Module created!");
      setTimeout(() => navigate(`/courses/${courseId}/manage`), 1000);
    } catch (err: any) {
      setError(err?.response?.data || "Could not create module");
    } finally { setLoading(false);}
  };

  return (
    <div className="max-w-lg mx-auto mt-12 p-8 rounded bg-white shadow">
      <h2 className="text-xl font-bold mb-4">Create Module</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input id="title" value={form.title} onChange={handleChange}
          className="w-full border p-2 rounded" placeholder="Module Title" required />
        <textarea id="description" value={form.description} onChange={handleChange}
          className="w-full border p-2 rounded" placeholder="Description" rows={4} required />
        {error && <div className="text-red-600">{error}</div>}
        {success && <div className="text-green-700">{success}</div>}
        <button
          disabled={loading}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >{loading ? "Creating..." : "Create Module"}</button>
      </form>
    </div>
  );
}
