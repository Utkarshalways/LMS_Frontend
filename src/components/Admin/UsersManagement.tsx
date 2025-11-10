import React, { useEffect, useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../../config";
import { useNavigate } from "react-router-dom";

interface User {
  userId: string;
  username: string;
  email: string;
  roles?: string[];
}

export default function UsersManagement() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState("");
  const [error, setError] = useState("");
  const [allowed, setAllowed] = useState<null | boolean>(null);
  const token = localStorage.getItem("token");
  const navigate = useNavigate();

  // Admin-only check
  useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (!userStr) {
      navigate("/login");
      return;
    }
    const roles: string[] = JSON.parse(userStr).roles;
    if (roles && roles.includes("admin")) {
      setAllowed(true);
    } else {
      setAllowed(false);
      setTimeout(() => navigate("/dashboard"), 2000);
    }
  }, [navigate]);

  // Fetch all users, then for each user fetch roles
  useEffect(() => {
    if (!allowed) return;
    setLoading(true);
    setError("");
    axios
      .get(`${API_BASE_URL}/api/auth/all-users`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then(async (res) => {
        let loadedUsers: User[] = res.data;
        // Fetch roles for each user in parallel
        const details = await Promise.all(
          loadedUsers.map(async (u) => {
            try {
              const roleResult = await axios.get(
                `${API_BASE_URL}/api/auth/users/${u.userId}/with-roles`,
                { headers: { Authorization: `Bearer ${token}` } }
              );
              return { ...u, roles: roleResult.data.roles ?? [] };
            } catch {
              return { ...u, roles: [] };
            }
          })
        );
        setUsers(details);
      })
      .catch(() => setError("Could not fetch users."))
      .finally(() => setLoading(false));
    // eslint-disable-next-line
  }, [allowed, actionMsg]); // reload when allowed changes, or after role update

  // Promote user to instructor
  const handlePromote = async (userId: string) => {
    setActionMsg("");
    setError("");
    try {
      await axios.post(
        `${API_BASE_URL}/api/auth/users/${userId}/make-instructor`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setActionMsg("User upgraded to instructor!");
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
        err?.response?.data ||
        "Could not promote user."
      );
    }
  };

  // Convert instructor to student
  const handleConvertToStudent = async (userId: string) => {
    console.log(userId);
    setActionMsg("");
    setError("");
    try {
      await axios.put(
        `${API_BASE_URL}/api/Auth/convert-to-student/${userId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setActionMsg("Instructor converted to student!");
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
        err?.response?.data ||
        "Could not convert user to student."
      );
    }
  };

  if (allowed === false) {
    return (
      <div className="text-center pt-16 text-red-700 text-xl">
        You are not authorized to view this page.<br />
        Redirecting to dashboard...
      </div>
    );
  }

  if (allowed === null || loading)
    return <div className="text-center pt-20">Loading users...</div>;
  if (error) {
    return (
      <section className="mb-10 bg-white dark:bg-zinc-900 rounded-xl shadow border border-gray-200 dark:border-zinc-800 p-6">
        <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-gray-100">User Management</h2>
        <div className="mb-4 text-red-600">{error}</div>
      </section>
    );
  }

  return (
    <section className="mb-10 bg-white dark:bg-zinc-900 rounded-xl shadow border border-gray-200 dark:border-zinc-800 p-6">
      <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-gray-100">User Management</h2>
      {actionMsg && <div className="mb-4 text-blue-700 dark:text-blue-400">{actionMsg}</div>}
      {users.length === 0 ? (
        <div className="text-gray-700 dark:text-gray-200">No users found.</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-100 dark:bg-zinc-800">
                <th className="p-3 font-semibold text-left text-gray-700 dark:text-gray-100">Username</th>
                <th className="p-3 font-semibold text-left text-gray-700 dark:text-gray-100">Email</th>
                <th className="p-3 font-semibold text-left text-gray-700 dark:text-gray-100">Roles</th>
                <th className="p-3 font-semibold text-left text-gray-700 dark:text-gray-100">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u, i) => (
                <tr key={u.userId} className={i % 2 === 0 ? "bg-white dark:bg-zinc-900" : "bg-gray-50 dark:bg-zinc-800"}>
                  <td className="p-3 text-gray-900 dark:text-gray-100">{u.username}</td>
                  <td className="p-3 text-gray-900 dark:text-gray-100">{u.email}</td>
                  <td className="p-3">{u.roles?.length ? <span className="rounded-full bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 px-3 py-1 text-xs font-semibold">{u.roles.join(", ")}</span> : <span className="text-gray-400">none</span>}</td>
                  <td className="p-3">
                    {!u.roles?.some(r => r === "admin" || r === "instructor") && (
                      <button className="bg-green-600 hover:bg-green-700 text-white text-sm px-3 py-1 rounded font-semibold mr-2" onClick={() => handlePromote(u.userId)}>
                        Make Instructor
                      </button>
                    )}
                    {u.roles?.includes("instructor") && (
                      <button className="bg-yellow-600 hover:bg-yellow-700 text-white text-sm px-3 py-1 rounded font-semibold" onClick={() => handleConvertToStudent(u.userId)}>
                        Convert to Student
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

