import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import { Input } from "../ui/input";
import { Button } from "../ui/button";

// Interfaces
interface Assignment {
  assignmentId: number;
  title: string;
  description: string;
  moduleId: number;
}

interface ContentItem {
  contentItemId: number;
  moduleId: number;
  title: string;
  type?: string;
  content?: string;
}

interface Module {
  moduleId: number;
  title: string;
  description?: string;
  assignments?: Assignment[];
  contentItems?: ContentItem[];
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
  // Content item management state
  const [contentItemForm, setContentItemForm] = useState<{ title: string; content?: string; moduleId: number | null }>({
    title: "",
    content: "",
    moduleId: null,
  });
  const [editContentItemId, setEditContentItemId] = useState<number | null>(null);

  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  // Fetch modules, assignments and content items per module
  const fetchModulesAndDetails = async () => {
    const token = localStorage.getItem("token");
    setLoading(true);
    setError("");
    try {
      const modRes = await axios.get(
        `${API_BASE_URL}/api/module/by-course/${courseId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const modules: Module[] = modRes.data;
      const modulesFully = await Promise.all(
        modules.map(async (m) => {
          const [assignRes, contentRes] = await Promise.all([
            axios
              .get(`${API_BASE_URL}/api/assignment/by-module/${m.moduleId}`, {
                headers: { Authorization: `Bearer ${token}` },
              }).catch(() => ({ data: [] })),
            axios
              .get(`${API_BASE_URL}/api/contentitem/by-module/${m.moduleId}`, {
                headers: { Authorization: `Bearer ${token}` },
              }).catch(() => ({ data: [] }))
          ]);
          return { ...m, assignments: assignRes.data, contentItems: contentRes.data };
        })
      );
      setModules(modulesFully);
    } catch {
      setError("Could not load modules, assignments, or content items.");
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchModulesAndDetails();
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

  // Content item form change
  const handleContentItemFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setContentItemForm(f => ({ ...f, [e.target.id]: e.target.value }));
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

  // Content item add/edit
  const handleContentItemSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(""); setError("");
    const token = localStorage.getItem("token");
    try {
      if (editContentItemId === null) {
        await axios.post(`${API_BASE_URL}/api/contentitem`, {
          moduleId: contentItemForm.moduleId,
          title: contentItemForm.title,
          content: contentItemForm.content,
        }, { headers: { Authorization: `Bearer ${token}` } });
        setMsg("Content item added!");
      } else {
        await axios.put(`${API_BASE_URL}/api/contentitem/${editContentItemId}`, {
          contentItemId: editContentItemId,
          moduleId: contentItemForm.moduleId,
          title: contentItemForm.title,
          content: contentItemForm.content,
        }, { headers: { Authorization: `Bearer ${token}` } });
        setMsg("Content item updated!");
        setEditContentItemId(null);
      }
      setContentItemForm({ title: "", content: "", moduleId: null });
    } catch (err: any) {
      setError(err?.response?.data || "Could not save content item.");
    }
  };

  // Delete functions
  const handleModuleDelete = async (moduleId: number) => {
    const token = localStorage.getItem("token");
    if (!window.confirm("Delete this module?")) return;
    setMsg(""); setError("");
    try {
      await axios.delete(`${API_BASE_URL}/api/module/${moduleId}`, { headers: { Authorization: `Bearer ${token}` } });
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
      await axios.delete(`${API_BASE_URL}/api/assignment/${assignmentId}`, { headers: { Authorization: `Bearer ${token}` } });
      setMsg("Assignment deleted!");
    } catch {
      setError("Could not delete assignment.");
    }
  };
  const handleContentItemDelete = async (contentItemId: number) => {
    const token = localStorage.getItem("token");
    if (!window.confirm("Delete this content item?")) return;
    setMsg(""); setError("");
    try {
      await axios.delete(`${API_BASE_URL}/api/contentitem/${contentItemId}`, { headers: { Authorization: `Bearer ${token}` } });
      setMsg("Content item deleted!");
    } catch {
      setError("Could not delete content item.");
    }
  };

  // Start module/assignment/content item edit
  const handleModuleEdit = (m: Module) => {
    setForm({ title: m.title, description: m.description || "" });
    setEditId(m.moduleId);
  };
  const handleAssignmentEdit = (assignment: Assignment) => {
    setAssignmentForm({
      title: assignment.title,
      description: assignment.description,
      moduleId: assignment.moduleId,
    });
    setEditAssignmentId(assignment.assignmentId);
  };
  const handleOpenAddAssignment = (moduleId: number) => {
    setAssignmentForm({ title: "", description: "", moduleId });
    setEditAssignmentId(null);
  };
  const handleOpenAddContentItem = (moduleId: number) => {
    setContentItemForm({ title: "", url: "", content: "", moduleId });
    setEditContentItemId(null);
  };
  const handleContentItemEdit = (ci: ContentItem, moduleId: number) => {
    setContentItemForm({
      title: ci.title, content: ci.content ?? "", moduleId
    });
    setEditContentItemId(ci.contentItemId);
  };

  return (
    <div className="w-full mx-8 p-6">
      <h2 className="text-2xl font-semibold mb-6">Manage Modules, Assignments & Content Items</h2>
      {msg && <div className="mb-4 text-green-700">{msg}</div>}
      {error && <div className="mb-4 text-red-600">{error}</div>}

      {/* Module add/update form */}
      <form className="mb-8 space-y-3 border bg-white dark:bg-neutral-900 p-4 rounded-xl" onSubmit={handleModuleSubmit}>
        <Input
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
          className="w-full border p-2 rounded shadow"
          placeholder="Description"
          rows={3}
        />
        <Button className="bg-blue-600 text-white px-4 py-2 rounded" type="submit">
          {editId === null ? "Add Module" : "Update Module"}
        </Button>
        {editId !== null && (
          <button type="button" className="ml-2 px-4 py-2 border rounded"
            onClick={() => { setEditId(null); setForm({ title: "", description: "" }); }}>
            Cancel
          </button>
        )}
      </form>

      {/* List of modules and details */}
      {loading ? (
        <div>Loading modules…</div>
      ) : modules.length === 0 ? (
        <div className="text-gray-500">No modules for this course.</div>
      ) : (
        <ul className="space-y-6 mx-">
          {modules.map(m => (
            <li key={m.moduleId} className="border rounded p-4 mb-4">
              <div className="font-bold">{m.title}</div>
              <div className="text-gray-500">{m.description}</div>
              <div className="mt-2">
                <button className="bg-blue-500 text-white px-2 py-1 rounded mr-2"
                  onClick={() => handleModuleEdit(m)}>Edit</button>
                <button className="bg-red-600 text-white px-2 py-1 rounded"
                  onClick={() => handleModuleDelete(m.moduleId)}>Delete</button>
                <button className="bg-green-600 text-white px-2 py-1 rounded ml-4"
                  onClick={() => handleOpenAddAssignment(m.moduleId)}>Add Assignment</button>
                <button className="bg-green-700 text-white px-2 py-1 rounded ml-2"
                  onClick={() => handleOpenAddContentItem(m.moduleId)}>Add Content Item</button>
              </div>

              {/* Assignment add/edit form (shown for the selected module) */}
              {assignmentForm.moduleId === m.moduleId && (
                <form className="mt-4 p-3 bg-gray-50 rounded space-y-2" onSubmit={handleAssignmentSubmit}>
                  <div className="font-semibold mb-1">{editAssignmentId === null ? "Add Assignment" : "Edit Assignment"}</div>
                  <input id="title" value={assignmentForm.title} onChange={handleAssignmentChange}
                    className="w-full border p-2 rounded" placeholder="Assignment Title" required />
                  <textarea id="description" value={assignmentForm.description} onChange={handleAssignmentChange}
                    className="w-full border p-2 rounded" placeholder="Assignment Description" rows={2} />
                  <button className="bg-blue-600 text-white px-4 py-2 rounded" type="submit">
                    {editAssignmentId === null ? "Add Assignment" : "Update Assignment"}
                  </button>
                  {editAssignmentId !== null && (
                    <button type="button" className="ml-2 px-4 py-2 border rounded"
                      onClick={() => { setEditAssignmentId(null); setAssignmentForm({ title: "", description: "", moduleId: m.moduleId }); }}>Cancel</button>
                  )}
                </form>
              )}

              {/* Content Item add/edit form (shown for the selected module) */}
              {contentItemForm.moduleId === m.moduleId && (
                <form onSubmit={handleContentItemSubmit} className="mt-2 bg-gray-50 p-3 rounded space-y-2">
                  <div className="font-semibold mb-1">{editContentItemId === null ? "Add Content Item" : "Edit Content Item"}</div>
                  <input id="title" value={contentItemForm.title} onChange={handleContentItemFormChange}
                    className="w-full border p-2 rounded" placeholder="Content Item Title" required />
                  <textarea id="content" value={contentItemForm.content} onChange={handleContentItemFormChange}
                    className="w-full border p-2 rounded" placeholder="Link URL" rows={2} />
                  <button className="bg-blue-600 text-white px-4 py-2 rounded" type="submit">
                    {editContentItemId === null ? "Add Content Item" : "Update Content Item"}
                  </button>
                  {editContentItemId !== null && (
                    <button type="button" className="ml-2 px-4 py-2 border rounded"
                      onClick={() => { setEditContentItemId(null); setContentItemForm({ title: "", content: "", moduleId: m.moduleId }); }}>Cancel</button>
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
                        <button className="bg-blue-500 text-white px-2 py-1 rounded mr-2 mt-1"
                          onClick={() => handleAssignmentEdit(a)}>Edit</button>
                        <button className="bg-red-600 text-white px-2 py-1 rounded mt-1"
                          onClick={() => handleAssignmentDelete(a.assignmentId)}>Delete</button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="ml-4 text-gray-400">No assignments yet.</div>
                )}
              </div>

              {/* List content items of this module */}
              <div className="mt-4">
                <div className="font-medium mb-1">Content Items:</div>
                {m.contentItems && m.contentItems.length > 0 ? (
                  <ul className="ml-4 space-y-2">
                    {m.contentItems.map(ci => (
                      <li key={ci.contentItemId} className="border-b pb-2">
                        <div className="font-semibold">{ci.title}</div>
                        {ci.url && <a href={ci.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline text-sm">{ci.url}</a>}
                        {ci.content && <div className="text-sm text-gray-600 whitespace-pre-line">{ci.content}</div>}
                        <button className="bg-blue-500 text-white px-2 py-1 rounded mr-2 mt-1"
                          onClick={() => handleContentItemEdit(ci, m.moduleId)}>Edit</button>
                        <button className="bg-red-600 text-white px-2 py-1 rounded mt-1"
                          onClick={() => handleContentItemDelete(ci.contentItemId)}>Delete</button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="ml-4 text-gray-400">No content items yet.</div>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
