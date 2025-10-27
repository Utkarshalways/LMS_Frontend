import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, Link } from "react-router-dom";

// TypeScript interfaces based on your backend DTO
interface TestAttemptDto {
  testAttemptId: number;
  userId: string;
  score: number;
  startTime: string; // ISO string
  endTime: string;   // ISO string
}

interface RouteParams {
  testId: string;
}

const TestAttempts: React.FC = () => {
  const { testId } = useParams();
  const [attempts, setAttempts] = useState<TestAttemptDto[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!testId) return;
    axios.get<TestAttemptDto[]>(`https://localhost:7092/api/tests/${testId}/allattempts`)
      .then(res => setAttempts(res.data))
      .catch(() => setAttempts([]))
      .finally(() => setLoading(false));
  }, [testId]);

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
            {attempts.map(a => (
              <tr key={a.testAttemptId} className="hover:bg-blue-50">
                <td className="py-2 px-4 border-b">{a.testAttemptId}</td>
                <td className="py-2 px-4 border-b">{a.userId}</td>
                <td className="py-2 px-4 border-b">{a.score}</td>
                <td className="py-2 px-4 border-b">{new Date(a.startTime).toLocaleString()}</td>
                <td className="py-2 px-4 border-b">{new Date(a.endTime).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <div className="mt-8 text-center">
        <Link to="/" className="text-blue-600 underline">Back to All Tests</Link>
      </div>
    </div>
  );
};

export default TestAttempts;
