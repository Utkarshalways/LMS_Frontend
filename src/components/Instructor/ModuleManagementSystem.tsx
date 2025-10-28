import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import { API_BASE_URL } from "../../config";

interface Module {
  moduleId: number;
  title: string;
  description?: string;
}

export default function ModuleManagementPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const [modules, setModules] = useState<Module[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<{ title: string; description: string }>({ title: "", description: "" });
  const [editId, setEditId] = useState<number | null>(null);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  // Fetch modules for this course
  const fetchModules = () => {
    const token = localStorage.getItem("token");
    setLoading(true);
    setError("");
    axios.get(`${API_BASE_URL}/api/module/by-course/${courseId}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => setModules(res.data))
      .catch(() => setError("Could not load modules."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchModules();
    // eslint-disable-next-line
  }, [courseId, msg]);

  // Handle change for form
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm(f => ({ ...f, [e.target.id]: e.target.value }));
  };

  // Create or update module
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(""); setError("");
    const token = localStorage.getItem("token");
    try {
      if (editId === null) {
        // Create new module
        await axios.post(`${API_BASE_URL}/api/module`, {
          courseId: Number(courseId),
          title: form.title,
          description: form.description
        }, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setMsg("Module added!");
      } else {
        // Update module
        await axios.put(`${API_BASE_URL}/api/module/${editId}`, {
          moduleId: editId,
          courseId: Number(courseId),
          title: form.title,
          description: form.description
        }, {
          headers: { Authorization: `Bearer ${token}` }
        });
        setMsg("Module updated!");
        setEditId(null);
      }
      setForm({ title: "", description: "" });
    } catch (err: any) {
      setError(err?.response?.data || "Could not save module.");
    }
  };

  // Edit icon click
  const handleEdit = (m: Module) => {
    setForm({ title: m.title, description: m.description || "" });
    setEditId(m.moduleId);
  };

  // Delete module
  const handleDelete = async (moduleId: number) => {
    const token = localStorage.getItem("token");
    if (!window.confirm("Delete this module?")) return;
    setMsg(""); setError("");
    try {
      await axios.delete(`${API_BASE_URL}/api/module/${moduleId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMsg("Module deleted!");
    } catch {
      setError("Could not delete module.");
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h2 className="text-2xl font-semibold mb-6">Manage Modules</h2>
      {msg && <div className="mb-4 text-green-700">{msg}</div>}
      {error && <div className="mb-4 text-red-600">{error}</div>}

      {/* Form for add/update */}
      <form className="mb-8 space-y-3" onSubmit={handleSubmit}>
        <input
          id="title"
          value={form.title}
          onChange={handleChange}
          className="w-full border p-2 rounded"
          placeholder="Module Title"
          required
        />
        <textarea
          id="description"
          value={form.description}
          onChange={handleChange}
          className="w-full border p-2 rounded"
          placeholder="Description"
          rows={3}
        />
        <button className="bg-blue-600 text-white px-4 py-2 rounded" type="submit">
          {editId === null ? "Add Module" : "Update Module"}
        </button>
        {editId !== null && (
          <button
            type="button"
            className="ml-2 px-4 py-2 border rounded"
            onClick={() => { setEditId(null); setForm({ title: "", description: "" }); }}
          >
            Cancel
          </button>
        )}
      </form>

      {/* List of modules */}
      {loading ? (
        <div>Loading modules…</div>
      ) : modules.length === 0 ? (
        <div className="text-gray-500">No modules for this course.</div>
      ) : (
        <table className="w-full border mb-4">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-2">Title</th>
              <th className="p-2">Description</th>
              <th className="p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {modules.map(m => (
              <tr key={m.moduleId}>
                <td className="p-2">{m.title}</td>
                <td className="p-2">{m.description || <span className="text-gray-400">-</span>}</td>
                <td className="p-2">
                  <button
                    className="bg-blue-500 text-white px-2 py-1 rounded"
                    onClick={() => handleEdit(m)}
                  >Edit</button>
                  <button
                    className="bg-red-600 text-white px-2 py-1 rounded ml-2"
                    onClick={() => handleDelete(m.moduleId)}
                  >Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
