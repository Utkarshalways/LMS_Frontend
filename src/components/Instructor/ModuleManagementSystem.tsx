import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import { API_BASE_URL } from "../../config";

// Interfaces
interface Assignment {
  assignmentId: number;
  title: string;
  description: string;
  moduleId: number;
}

interface Module {
  moduleId: number;
  title: string;
  description?: string;
  assignments?: Assignment[];
}

export default function ModuleManagementPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const [modules, setModules] = useState<Module[]>([]);
  const [loading, setLoading] = useState(true);
  // Form state for module operations
  const [form, setForm] = useState<{ title: string; description: string }>({
    title: "",
    description: "",
  });
  const [editId, setEditId] = useState<number | null>(null);
  // Assignment management state
  const [assignmentForm, setAssignmentForm] = useState<{ title: string; description: string; moduleId: number | null }>({
    title: "",
    description: "",
    moduleId: null,
  });
  const [editAssignmentId, setEditAssignmentId] = useState<number | null>(null);

  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  // Fetch modules and assignments per module
  const fetchModulesAndAssignments = async () => {
    const token = localStorage.getItem("token");
    setLoading(true);
    setError("");
    try {
      // Fetch modules
      const modRes = await axios.get(
        `${API_BASE_URL}/api/module/by-course/${courseId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const modules: Module[] = modRes.data;
      // For each module, fetch assignments
      const modulesWithAssignments = await Promise.all(
        modules.map(async (m) => {
          try {
            const assignRes = await axios.get(
              `${API_BASE_URL}/api/assignment/by-module/${m.moduleId}`,
              { headers: { Authorization: `Bearer ${token}` } }
            );
            return { ...m, assignments: assignRes.data || [] };
          } catch {
            return { ...m, assignments: [] };
          }
        })
      );
      setModules(modulesWithAssignments);
    } catch {
      setError("Could not load modules or assignments.");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchModulesAndAssignments();
    // eslint-disable-next-line
  }, [courseId, msg]);

  // Module form change
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm(f => ({ ...f, [e.target.id]: e.target.value }));
  };

  // Assignment form change
  const handleAssignmentChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setAssignmentForm(f => ({ ...f, [e.target.id]: e.target.value }));
  };

  // Module add/edit
  const handleModuleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(""); setError("");
    const token = localStorage.getItem("token");
    try {
      if (editId === null) {
        await axios.post(`${API_BASE_URL}/api/module`, {
          courseId: Number(courseId),
          title: form.title,
          description: form.description,
        }, { headers: { Authorization: `Bearer ${token}` } });
        setMsg("Module added!");
      } else {
        await axios.put(`${API_BASE_URL}/api/module/${editId}`, {
          moduleId: editId,
          courseId: Number(courseId),
          title: form.title,
          description: form.description,
        }, { headers: { Authorization: `Bearer ${token}` } });
        setMsg("Module updated!");
        setEditId(null);
      }
      setForm({ title: "", description: "" });
    } catch (err: any) {
      setError(err?.response?.data || "Could not save module.");
    }
  };

  // Assignment add/edit
  const handleAssignmentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(""); setError("");
    const token = localStorage.getItem("token");
    try {
      if (editAssignmentId === null) {
        await axios.post(`${API_BASE_URL}/api/assignment`, {
          moduleId: assignmentForm.moduleId,
          title: assignmentForm.title,
          description: assignmentForm.description,
        }, { headers: { Authorization: `Bearer ${token}` } });
        setMsg("Assignment added!");
      } else {
        await axios.put(`${API_BASE_URL}/api/assignment/${editAssignmentId}`, {
          assignmentId: editAssignmentId,
          // moduleId is not editable on update, if needed include as backend requires
          title: assignmentForm.title,
          description: assignmentForm.description,
        }, { headers: { Authorization: `Bearer ${token}` } });
        setMsg("Assignment updated!");
        setEditAssignmentId(null);
      }
      setAssignmentForm({ title: "", description: "", moduleId: null });
    } catch (err: any) {
      setError(err?.response?.data || "Could not save assignment.");
    }
  };

  // Delete functions
  const handleModuleDelete = async (moduleId: number) => {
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

  const handleAssignmentDelete = async (assignmentId: number) => {
    const token = localStorage.getItem("token");
    if (!window.confirm("Delete this assignment?")) return;
    setMsg(""); setError("");
    try {
      await axios.delete(`${API_BASE_URL}/api/assignment/${assignmentId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMsg("Assignment deleted!");
    } catch {
      setError("Could not delete assignment.");
    }
  };

  // Start module edit
  const handleModuleEdit = (m: Module) => {
    setForm({ title: m.title, description: m.description || "" });
    setEditId(m.moduleId);
  };

  // Start assignment edit
  const handleAssignmentEdit = (assignment: Assignment) => {
    setAssignmentForm({
      title: assignment.title,
      description: assignment.description,
      moduleId: assignment.moduleId,
    });
    setEditAssignmentId(assignment.assignmentId);
  };

  // Open assignment add form for a module
  const handleOpenAddAssignment = (moduleId: number) => {
    setAssignmentForm({ title: "", description: "", moduleId });
    setEditAssignmentId(null);
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h2 className="text-2xl font-semibold mb-6">Manage Modules & Assignments</h2>
      {msg && <div className="mb-4 text-green-700">{msg}</div>}
      {error && <div className="mb-4 text-red-600">{error}</div>}

      {/* Module add/update form */}
      <form className="mb-8 space-y-3" onSubmit={handleModuleSubmit}>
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

      {/* List of modules and assignments */}
      {loading ? (
        <div>Loading modules…</div>
      ) : modules.length === 0 ? (
        <div className="text-gray-500">No modules for this course.</div>
      ) : (
        <ul className="space-y-6">
          {modules.map(m => (
            <li key={m.moduleId} className="border rounded p-4 mb-4">
              <div className="font-bold">{m.title}</div>
              <div className="text-gray-500">{m.description}</div>
              <div className="mt-2">
                <button
                  className="bg-blue-500 text-white px-2 py-1 rounded mr-2"
                  onClick={() => handleModuleEdit(m)}
                >Edit</button>
                <button
                  className="bg-red-600 text-white px-2 py-1 rounded"
                  onClick={() => handleModuleDelete(m.moduleId)}
                >Delete</button>
                <button
                  className="bg-green-600 text-white px-2 py-1 rounded ml-4"
                  onClick={() => handleOpenAddAssignment(m.moduleId)}
                >Add Assignment</button>
              </div>

              {/* Assignment add/edit form (shown for the selected module) */}
              {assignmentForm.moduleId === m.moduleId && (
                <form className="mt-4 p-3 bg-gray-50 rounded space-y-2" onSubmit={handleAssignmentSubmit}>
                  <div className="font-semibold mb-1">
                    {editAssignmentId === null ? "Add Assignment" : "Edit Assignment"}
                  </div>
                  <input
                    id="title"
                    value={assignmentForm.title}
                    onChange={handleAssignmentChange}
                    className="w-full border p-2 rounded"
                    placeholder="Assignment Title"
                    required
                  />
                  <textarea
                    id="description"
                    value={assignmentForm.description}
                    onChange={handleAssignmentChange}
                    className="w-full border p-2 rounded"
                    placeholder="Assignment Description"
                    rows={2}
                  />
                  <button className="bg-blue-600 text-white px-4 py-2 rounded" type="submit">
                    {editAssignmentId === null ? "Add Assignment" : "Update Assignment"}
                  </button>
                  {editAssignmentId !== null && (
                    <button
                      type="button"
                      className="ml-2 px-4 py-2 border rounded"
                      onClick={() => { setEditAssignmentId(null); setAssignmentForm({ title: "", description: "", moduleId: m.moduleId }); }}
                    >
                      Cancel
                    </button>
                  )}
                </form>
              )}

              {/* List assignments of this module */}
              <div className="mt-4">
                <div className="font-medium mb-1">Assignments:</div>
                {m.assignments && m.assignments.length > 0 ? (
                  <ul className="ml-4 space-y-2">
                    {m.assignments.map(a => (
                      <li key={a.assignmentId} className="border-b pb-2">
                        <div className="font-semibold">{a.title}</div>
                        <div className="text-sm text-gray-600">{a.description}</div>
                        <button
                          className="bg-blue-500 text-white px-2 py-1 rounded mr-2 mt-1"
                          onClick={() => handleAssignmentEdit(a)}
                        >Edit</button>
                        <button
                          className="bg-red-600 text-white px-2 py-1 rounded mt-1"
                          onClick={() => handleAssignmentDelete(a.assignmentId)}
                        >Delete</button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="ml-4 text-gray-400">No assignments yet.</div>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
