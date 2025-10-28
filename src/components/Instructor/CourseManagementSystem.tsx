import React, { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../../config";
import { useParams, useNavigate } from "react-router-dom";
import type { Course,User, } from "../../types/someInterfaces";

export default function CourseManagementPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [editMode, setEditMode] = useState(false);
  const [editForm, setEditForm] = useState<{ title: string; description: string; isPublished: boolean } | null>(null);
  const [loading, setLoading] = useState(true);
  const [allowed, setAllowed] = useState<null | boolean>(null);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const userStr = localStorage.getItem("user");
  const username = userStr ? JSON.parse(userStr).username : null;

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError("");
      setAllowed(null);
      try {
        // 1. Get course info
        const res = await axios.get(`${API_BASE_URL}/api/courses/${courseId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const courseData: Course = res.data;
        setCourse(courseData);

        // 2. Only allow if createdBy == current user
        if (username && courseData.createdBy === username) {
          setAllowed(true);
          setEditForm({
            title: courseData.title,
            description: courseData.description,
            isPublished: courseData.isPublished,
          });

          // 3. Fetch enrolled users with roles
          const enrolledUsers: User[] = [];
          for (const enr of courseData.enrollments) {
            try {
              const userWithRoles = await axios.get(
                `${API_BASE_URL}/api/auth/users/${enr.userId}/with-roles`,
                { headers: { Authorization: `Bearer ${token}` } }
              );
              enrolledUsers.push(userWithRoles.data);
            } catch { /* Ignore failures for users */ }
          }
          setUsers(enrolledUsers);
        } else {
          setAllowed(false);
          setTimeout(() => navigate("/dashboard"), 2000);
        }
      } catch (err: any) {
        setError("Error loading course or permissions.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
    // eslint-disable-next-line
  }, [courseId, username, token, navigate, msg]);

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value, type, checked } = e.target;
    setEditForm(prev => prev ? { ...prev, [id]: type === "checkbox" ? checked : value } : prev);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editForm || !course) return;
    setMsg("");
    setError("");
    try {
      await axios.put(
        `${API_BASE_URL}/api/courses/${course.courseId}`,
        {
          courseId: course.courseId,
          ...editForm
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMsg("Course updated successfully.");
      setEditMode(false);
      // Refetch to update UI
    } catch (err: any) {
      setError(err?.response?.data || "Could not update course.");
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this course? This cannot be undone.")) return;
    setMsg("");
    setError("");
    try {
      await axios.delete(`${API_BASE_URL}/api/courses/${course?.courseId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMsg("Course deleted. Redirecting...");
      setTimeout(() => navigate("/courses"), 1200);
    } catch (err: any) {
      setError(err?.response?.data || "Could not delete course.");
    }
  };

  if (allowed === false)
    return <div className="pt-20 text-center text-red-600 text-lg">You are not authorized.<br />Redirecting...</div>;
  if (loading || allowed === null)
    return <div className="pt-20 text-center">Loading course management...</div>;
  if (error) return <div className="pt-20 text-center text-red-600">{error}</div>;
  if (!course) return <div className="pt-20 text-center">No course found.</div>;

  return (
    <div className="max-w-4xl mx-auto px-5 py-8">
      <h1 className="text-3xl font-bold mb-6">Manage Course: {course.title}</h1>
      <div className="mb-4">Created by: <b>{course.createdBy}</b></div>
      {msg && <div className="mb-4 text-green-700">{msg}</div>}
      {error && <div className="mb-4 text-red-700">{error}</div>}

      {!editMode ? (
        <div className="mb-6 p-4 border rounded">
          <p>
            <span className="font-semibold">Title:</span> {course.title} <br />
            <span className="font-semibold">Description:</span> {course.description} <br />
            <span className="font-semibold">Published:</span> {course.isPublished ? "Yes" : "No"}
          </p>
          <button className="mt-4 px-4 py-2 bg-blue-600 text-white rounded mr-2" onClick={() => setEditMode(true)}>Edit Course</button>
          <button className="mt-4 px-4 py-2 bg-red-600 text-white rounded" onClick={handleDelete}>Delete Course</button>
        </div>
      ) : (
        <form className="mb-6 p-4 border rounded space-y-3" onSubmit={handleUpdate}>
          <div>
            <label className="block font-medium mb-1">Title</label>
            <input id="title" value={editForm?.title || ""} onChange={handleEditChange} className="w-full border rounded px-3 py-2" required />
          </div>
          <div>
            <label className="block font-medium mb-1">Description</label>
            <textarea id="description" value={editForm?.description || ""} onChange={handleEditChange}
              className="w-full border rounded px-3 py-2" required />
          </div>
          <div className="flex items-center">
            <input id="isPublished" type="checkbox" checked={!!editForm?.isPublished} onChange={handleEditChange} className="mr-2" />
            <label htmlFor="isPublished">Published</label>
          </div>
          <button type="submit" className="bg-blue-600 text-white rounded px-4 py-2">Save</button>
          <button type="button" className="ml-2 px-4 py-2 border rounded" onClick={() => setEditMode(false)}>Cancel</button>
        </form>
      )}

      <h2 className="text-xl font-semibold mb-2">Enrolled Users</h2>
      <table className="w-full mb-8 border">
        <thead><tr className="bg-gray-100">
          <th className="p-2">Username</th>
          <th className="p-2">Email</th>
          <th className="p-2">Roles</th>
          <th className="p-2">Status</th>
        </tr></thead>
        <tbody>
          {users.map(u =>
            <tr key={u.userId}>
              <td className="p-2">{u.username}</td>
              <td className="p-2">{u.email}</td>
              <td className="p-2">{u.roles?.join(", ")}</td>
              <td className="p-2">{course.enrollments.find(e => e.userId === u.userId)?.status ?? '-'}</td>
            </tr>
          )}
        </tbody>
      </table>

      <h2 className="text-xl font-semibold mb-2">Modules</h2>
      <ul className="mb-8">
        {course.modules.map(m => (
          <li key={m.moduleId} className="mb-2 flex items-center">
            <span className="font-medium">{m.title}</span>
            <button
              className="ml-4 px-3 py-1 bg-blue-600 text-white rounded"
              onClick={() => navigate(`/modules/${m.moduleId}/edit`)}
            >Edit</button>
          </li>
        ))}
      </ul>

      <h2 className="text-xl font-semibold mb-2">Assignments</h2>
      <ul className="mb-8">
        {course.assignments.map(a => (
          <li key={a.assignmentId} className="mb-2 flex items-center">
            <span className="font-medium">{a.title}</span>
            <button
              className="ml-4 px-3 py-1 bg-blue-600 text-white rounded"
              onClick={() => navigate(`/assignments/${a.assignmentId}/edit`)}
            >Edit</button>
          </li>
        ))}
      </ul>

      <h2 className="text-xl font-semibold mb-2">Tests</h2>
      <ul className="mb-8">
        {course.tests.map(t => (
          <li key={t.testId} className="mb-2 flex items-center">
            <span className="font-medium">{t.title}</span>
            <button
              className="ml-4 px-3 py-1 bg-blue-600 text-white rounded"
              onClick={() => navigate(`/tests/${t.testId}/edit`)}
            >Edit</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
