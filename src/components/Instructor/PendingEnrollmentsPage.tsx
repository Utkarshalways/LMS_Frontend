import React, { useEffect, useState } from "react";
import axios from "axios";
import api from "../../lib/api";
import { API_BASE_URL } from "../../config";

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

  if (loading) return <div className="pt-20 text-center">Loading pending requests...</div>;
  if (error) return <div className="text-red-600 pt-10 text-center">{error}</div>;

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h2 className="text-2xl font-semibold mb-6">Pending Enrollment Requests</h2>
      {msg && <div className="mb-4 text-green-700">{msg}</div>}
      {requests.length === 0 ? (
        <div className="text-gray-700">No pending requests.</div>
      ) : (
        <table className="w-full border mb-8">
          <thead>
            <tr className="bg-gray-100">
              <th className="p-2">Enrollment ID</th>
              <th className="p-2">Course ID</th>
              <th className="p-2">User ID</th>
              <th className="p-2">Status</th>
              <th className="p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {requests.map(r => (
              <tr key={r.enrollmentId}>
                <td className="p-2">{r.enrollmentId}</td>
                <td className="p-2">{r.courseId}</td>
                <td className="p-2">{r.userId}</td>
                <td className="p-2">{r.status}</td>
                <td className="p-2">
                  <button
                    className="bg-green-600 text-white px-2 py-1 rounded mr-2"
                    onClick={() => handleUpdate(r.enrollmentId, true)}
                  >Approve</button>
                  <button
                    className="bg-red-600 text-white px-2 py-1 rounded"
                    onClick={() => handleUpdate(r.enrollmentId, false)}
                  >Reject</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
