import React, { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../../config";
import { useParams, useNavigate } from "react-router-dom";
import type { Course, User } from "../../types/someInterfaces";
import { Button } from "../ui/button";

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


  // console.log(username);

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
        if (username == "admin" || username && courseData.createdBy === username) {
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

  // ——— Style constants ———
  const sectionCard = "bg-white dark:bg-zinc-900 rounded-lg border border-gray-200 dark:border-zinc-800 shadow-md mb-8";
  const cardHeader =  " px-6 pt-5 pb-3 border-b text-lg font-semibold text-gray-800 dark:text-gray-100 ";
  const cardContent = "px-6 py-4 flex flex-col gap-2 mb-2";
  const tableHeader = "bg-green-50 dark:bg-zinc-800 text-gray-700 dark:text-gray-100";
  const tableBody = "bg-white dark:bg-zinc-900";
  const cell = "p-2";

  return (
    <div className="w-full mx-14 px-3 py-7">

      <div className={sectionCard + " mb-6 "}>
        <div className={cardHeader}>Manage Course: {course.title}</div>
        <div className={cardContent + " pb-1"}>

  {/* --- If in edit mode, render a form --- */}
  {editMode ? (
    <form onSubmit={handleUpdate} className="flex flex-col gap-2 mb-4">
      <label>
        <span className="font-bold">Title:</span>
        <input
          id="title"
          value={editForm?.title ?? ""}
          onChange={handleEditChange}
          className="w-full border rounded px-3 py-2 mt-1"
          required
        />
      </label>
      <label>
        <span className="font-bold">Description:</span>
        <textarea
          id="description"
          value={editForm?.description ?? ""}
          onChange={handleEditChange}
          rows={3}
          className="w-full border rounded px-3 py-2 mt-1"
          required
        />
      </label>
      <label className="flex items-center gap-2">
        <input
          id="isPublished"
          type="checkbox"
          checked={editForm?.isPublished ?? false}
          onChange={handleEditChange}
        />
        Publish Course
      </label>
      <div className="flex gap-3 mt-2">
        <Button type="submit" className="bg-green-600 text-white font-semibold rounded px-4 py-2">
          Save
        </Button>
        <Button type="button" onClick={() => setEditMode(false)} className="bg-gray-300 text-black font-semibold rounded px-4 py-2">
          Cancel
        </Button>
      </div>
    </form>
  ) : (
    <>
      <div className="text-sm text-gray-500 dark:text-gray-400 mb-2">Created by <b>{course.createdBy}</b> on {course.createdAt?.substring(0, 10)}</div>
      <div>
        <span className="font-bold">Title:</span> {course.title}
      </div>
      <div>
        <span className="font-bold">Description:</span>
        <span className="ml-1">{course.description}</span>
      </div>
      <div>
        <span className="font-bold">Published:</span>{" "}
        <span className="ml-1">{course.isPublished ?
          <span className="px-2 py-1 rounded bg-green-100 text-green-700 text-xs font-semibold">Yes</span>
          : <span className="px-2 py-1 rounded bg-gray-100 text-gray-700 text-xs font-semibold">No</span>
        }
        </span>
      </div>
      <div>
        <span className="font-bold">Last Updated:</span>{" "}
        {course.updatedAt?.substring(0, 10) || course.createdAt?.substring(0, 10)}
      </div>
      <div className="mt-4 flex gap-2">
        <Button
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-1 font-medium rounded mr-2"
          onClick={() => setEditMode(true)}
        >Edit Course</Button>
        <Button
          className="bg-red-600 hover:bg-red-700 text-white px-4 py-1 font-medium rounded"
          onClick={handleDelete}
        >Delete Course</Button>
      </div>
    </>
  )}
</div>

      </div>

      {/* --- ENROLLED USERS --- */}
      <div className={sectionCard}>
        <div className={cardHeader}>Enrolled Users</div>
        <div className={cardContent + " pb-0"}>
          <table className="w-full text-sm">
            <thead>
              <tr className={tableHeader}>
                <th className={cell}>Username</th>
                <th className={cell}>Email</th>
                <th className={cell}>Roles</th>
                <th className={cell}>Status</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u, idx) =>
                <tr key={u.userId} className={idx % 2 === 0 ? tableBody : "bg-green-50 dark:bg-zinc-800"}>
                  <td className={cell}>{u.username}</td>
                  <td className={cell}>{u.email}</td>
                  <td className={cell}>{u.roles?.join(", ")}</td>
                  <td className={cell}>{course.enrollments.find(e => e.userId === u.userId)?.status ?? '-'}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* --- MODULES --- */}
      <div className={sectionCard}>
        <div className={cardHeader + " flex items-center justify-between"}>
          <span>Modules</span>
          <Button
            className="bg-green-600 hover:bg-green-700 text-white rounded px-4 py-1 font-medium"
            onClick={() => navigate(`/courses/${courseId}/modules/manage`)}
          >Manage</Button>
        </div>
        <div className={cardContent + " pb-0"}>
          <ul>
            {course.modules.map((m, i) => (
              <li key={m.moduleId} className="py-2 flex items-center justify-between border-b last:border-b-0 border-gray-100 dark:border-zinc-800">
                <div>
                  <div className="font-medium">{m.title}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">{m.description ? m.description : "No description"}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* --- TESTS --- */}
      <div className={sectionCard + " mb-0"}>
        <div className={cardHeader + "flex items-center justify-between "}>

          <span>Tests</span>
          <Button
            className="bg-green-600 hover:bg-green-700 text-white rounded px-3 py-1 text-sm"
            onClick={() => navigate(`/courses/${course.courseId}/managetest`)}
          >Edit</Button>

        </div>

        <div className={cardContent + " pb-0"}>
          <ul>
            {course.tests.map((t, i) => (
              <li key={t.testId} className="py-2 flex items-center justify-between border-b last:border-b-0 border-gray-100 dark:border-zinc-800">
                <div>
                  <div className="font-medium">{t.title}</div>
                  {t.type && <div className="text-xs text-gray-500 dark:text-gray-400">{t.type}</div>}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
