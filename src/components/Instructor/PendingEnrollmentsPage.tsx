import React, { useEffect, useState } from "react";
import api from "../../lib/api";
import { Button } from "../ui/button";

interface PendingRequest {
  enrollmentId: number;
  courseId: number;
  userId: string;
  status: string;
}

export default function PendingEnrollmentsPage() {
  const [requests, setRequests] = useState<PendingRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    setLoading(true);
    setMsg("");
    setError("");
    api.get(`/api/enrollment/pending-requests/my-courses`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => setRequests(res.data))
      .catch(() => setError("Failed to fetch pending requests."))
      .finally(() => setLoading(false));
  }, [msg]);

  const handleUpdate = async (id: number, approve: boolean) => {
    setMsg("");
    try {
      const token = localStorage.getItem("token");
      await api.put(
        `/api/enrollment/${id}`,
        {
          enrollmentId: id,
          status: approve ? "approved" : "rejected"
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMsg(`Request ${approve ? "approved" : "rejected"}.`);
    } catch {
      setError("Could not process the request.");
    }
  };

  if (loading) return <div className="pt-20 text-center dark:text-gray-100">Loading pending requests...</div>;
  if (error) return <div className="text-red-600 dark:text-red-400 pt-10 text-center">{error}</div>;

  return (
    <div className="max-w-4xl mx-auto my-10 px-6 py-8 bg-white dark:bg-zinc-900 rounded-2xl shadow-md dark:shadow dark:border dark:border-zinc-700">
      <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-gray-100">Pending Enrollment Requests</h2>
      {msg && <div className="mb-4 text-green-700 dark:text-green-400">{msg}</div>}
      {requests.length === 0 ? (
        <div className="text-gray-700 dark:text-gray-300">No pending requests.</div>
      ) : (
        <div className="overflow-x-auto rounded-2xl">
          <table className="w-full border-separate border-spacing-0">
            <thead>
              <tr>
                <th className="p-3 font-semibold text-left text-gray-700 dark:text-gray-100">Enrollment ID</th>
                <th className="p-3 font-semibold text-left text-gray-700 dark:text-gray-100">Course ID</th>
                <th className="p-3 font-semibold text-left text-gray-700 dark:text-gray-100">User ID</th>
                <th className="p-3 font-semibold text-left text-gray-700 dark:text-gray-100">Status</th>
                <th className="p-3 font-semibold text-left text-gray-700 dark:text-gray-100">Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map((r, i) => (
                <tr
                  key={r.enrollmentId}
                  className={
                    i % 2 === 0
                      ? "bg-white dark:bg-zinc-900"
                      : "bg-gray-50 dark:bg-zinc-800"
                  }
                >
                  <td className="p-3 text-gray-900 dark:text-gray-100">{r.enrollmentId}</td>
                  <td className="p-3 text-gray-900 dark:text-gray-100">{r.courseId}</td>
                  <td className="p-3 font-mono text-xs text-gray-700 dark:text-gray-300">{r.userId}</td>
                  <td className="p-3">
                    <span className="rounded-full bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-100 px-3 py-1 text-xs font-semibold">
                      {r.status}
                    </span>
                  </td>
                  <td className="p-3 flex gap-2">
                    <Button
                      className="bg-green-600 hover:bg-green-700 text-white text-sm px-3 py-1 rounded font-semibold dark:bg-green-700 dark:hover:bg-green-600"
                      onClick={() => handleUpdate(r.enrollmentId, true)}
                    >Approve</Button>
                    <Button
                      className="bg-red-600 hover:bg-red-700 text-white text-sm px-3 py-1 rounded font-semibold dark:bg-red-700 dark:hover:bg-red-600"
                      onClick={() => handleUpdate(r.enrollmentId, false)}
                    >Reject</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
