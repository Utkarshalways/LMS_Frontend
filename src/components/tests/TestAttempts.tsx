import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, Link } from "react-router-dom";
import { API_BASE_URL } from "../../config";
import { useAuth } from "../../context/AuthContext";

interface TestAttemptDto {
  testAttemptId: number;
  userId: string;
  score: number;
  startTime: string;
  endTime: string;
}

const TestAttempts: React.FC = () => {
  const { testId } = useParams();
  const { user } = useAuth();
  const userId = user?.userId;

  const [attempts, setAttempts] = useState<TestAttemptDto[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    // Wait until we have both testId and userId
    if (!testId || !userId) return;

    const token = localStorage.getItem("token");
    if (!token) return;

    const fetchAttempts = async () => {
      try {
        const res = await axios.get<TestAttemptDto[]>(
          `${API_BASE_URL}/api/tests/${testId}/allattempts`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        // Filter attempts for this user
        console.log("res",res.data);
        const filtered = res.data.filter((a) => a.userId === userId);
        setAttempts(filtered);
      } catch (error) {
        console.error("Error fetching attempts:", error);
        setAttempts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAttempts();
  }, [testId, userId]); 

  return (
    <div className="max-w-2xl mx-auto mt-8 bg-white rounded shadow p-6">
      <h2 className="text-2xl font-bold mb-6">Test Attempts for Test #{testId}</h2>
      {loading ? (
        <div className="text-center py-10">Loading...</div>
      ) : attempts.length === 0 ? (
        <div className="text-center text-gray-500 py-10">No attempts found.</div>
      ) : (
        <table className="w-full border border-gray-300">
          <thead>
            <tr className="bg-blue-100">
              <th className="py-2 px-4 border-b">Attempt ID</th>
              <th className="py-2 px-4 border-b">User ID</th>
              <th className="py-2 px-4 border-b">Score</th>
              <th className="py-2 px-4 border-b">Start Time</th>
              <th className="py-2 px-4 border-b">End Time</th>
            </tr>
          </thead>
          <tbody>
            {attempts.map((a) => (
              <tr key={a.testAttemptId} className="hover:bg-blue-50">
                <td className="py-2 px-4 border-b">{a.testAttemptId}</td>
                <td className="py-2 px-4 border-b">{a.userId}</td>
                <td className="py-2 px-4 border-b">{a.score}</td>
                <td className="py-2 px-4 border-b">
                  {new Date(a.startTime).toLocaleString()}
                </td>
                <td className="py-2 px-4 border-b">
                  {new Date(a.endTime).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <div className="mt-8 text-center">
        <Link to="/getalltests" className="text-blue-600 underline">
          Back to All Tests
        </Link>
      </div>
    </div>
  );
};

export default TestAttempts;
