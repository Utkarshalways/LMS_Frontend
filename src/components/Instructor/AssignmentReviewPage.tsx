import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../config";

interface Assignment {
  assignmentId: number;
  title: string;
  description: string;
}

interface Submission {
  submissionId: number;
  assignmentId: number;
  userId: string;
  content: string;
  submittedAt: string;
  grade?: number;
  feedback?: string;
  status?: string;
}

interface Module {
  moduleId: number;
  title: string;
  description?: string;
  assignments?: Assignment[];
}

interface CourseShort {
  courseId: string;
  title: string;
}

export default function AssignmentReviewPage() {
  const params = useParams<{ courseId: string }>();
  const initialCourseId = params.courseId || "";
  const [courses, setCourses] = useState<CourseShort[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>(initialCourseId);
  const [modules, setModules] = useState<Module[]>([]);
  const [selectedModuleId, setSelectedModuleId] = useState<number | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState("");
  const [error, setError] = useState("");
  const [gradingValues, setGradingValues] = useState<{ [id: number]: { grade: string; feedback: string } }>({});
  const navigate = useNavigate();

  // Fetch all courses for dropdown
  useEffect(() => {
    const token = localStorage.getItem("token");
    axios
      .get(`${API_BASE_URL}/api/courses`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then(res => {
        setCourses((res.data || []).map((c: any) => ({
          courseId: c.courseId,
          title: c.title
        })));
      })
      .catch(() => setError("Could not load courses."));
  }, []);

  // Whenever selectedCourseId changes, update URL and modules
  useEffect(() => {
    if (!selectedCourseId) return;
    // Avoid infinite loops: only change route if different
    if (params.courseId !== selectedCourseId) {
      navigate(`/courses/${selectedCourseId}/assignments/review`, { replace: true });
      // navigation will set params.courseId and reset state
    }
    setSelectedModuleId(null); // reset module selection
    setModules([]);
    setSubmissions([]);
    setGradingValues({});
  // eslint-disable-next-line
  }, [selectedCourseId]);

  // Fetch modules (and assignments) for the selected course
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!selectedCourseId) return;
    setLoading(true);
    axios
      .get(`${API_BASE_URL}/api/module/by-course/${selectedCourseId}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then(async (res) => {
        const mods: Module[] = res.data;
        // Attach assignments to each module
        const withAssignments = await Promise.all(
          mods.map(async (m) => {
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
        setModules(withAssignments);
        setLoading(false);
      })
      .catch(() => {
        setModules([]);
        setError("Could not load modules.");
        setLoading(false);
      });
  }, [selectedCourseId, actionMsg]);

  // Fetch submissions for selected module's assignments
  useEffect(() => {
    if (!selectedModuleId) return;
    const token = localStorage.getItem("token");
    setLoading(true);
    setError("");
    const module = modules.find((m) => m.moduleId === selectedModuleId);
    const assignmentIds =
      module?.assignments?.map((a) => a.assignmentId) ?? [];
    Promise.all(
      assignmentIds.map((assignmentId) =>
        axios
          .get(`${API_BASE_URL}/api/AssignmentSubmission/by-assignment/${assignmentId}`, {
            headers: { Authorization: `Bearer ${token}` }
          })
          .then((res) => res.data)
      )
    )
      .then((results) => {
        setSubmissions([].concat(...results));
        setLoading(false);
      })
      .catch(() => {
        setError("Could not load submissions.");
        setLoading(false);
      });
  }, [selectedModuleId, modules, actionMsg]);

  // Handle grading form input
  const handleGradingChange = (submissionId: number, field: "grade" | "feedback", value: string) => {
    setGradingValues((vals) => ({
      ...vals,
      [submissionId]: {
        ...vals[submissionId],
        [field]: value,
      },
    }));
  };

  // Grade (update) submission
  const handleGrade = async (submission: Submission) => {
    const token = localStorage.getItem("token");
    setActionMsg("");
    setError("");
    try {
      await axios.put(
        `${API_BASE_URL}/api/AssignmentSubmission/${submission.submissionId}/grade`,
        {
          submissionId: submission.submissionId,
          grade: gradingValues[submission.submissionId]?.grade ?? "",
          feedback: gradingValues[submission.submissionId]?.feedback ?? "",
          Status: "graded",
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setActionMsg("Grading saved!");
    } catch {
      setError("Failed to save grade!");
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-6">Assignment Review & Grading</h2>
      {actionMsg && <div className="mb-4 text-green-700">{actionMsg}</div>}
      {error && <div className="mb-4 text-red-600">{error}</div>}

      {/* Always show course select at the top */}
      <div className="mb-8">
        <label className="font-bold mr-3">Select Course:</label>
        <select
          value={selectedCourseId}
          className="border rounded px-2 py-1 mr-3"
          onChange={e => setSelectedCourseId(e.target.value)}
        >
          <option value="">-- Choose a course --</option>
          {courses.map((c) => (
            <option key={c.courseId} value={c.courseId}>
              {c.title} ({c.courseId})
            </option>
          ))}
        </select>
        <label className="font-bold mr-3 ml-10">Select Module:</label>
        <select
          value={selectedModuleId ?? ""}
          className="border rounded px-2 py-1"
          onChange={(e) => setSelectedModuleId(Number(e.target.value))}
          disabled={!selectedCourseId}
        >
          <option value="">-- Choose a module --</option>
          {modules.map((m) => (
            <option key={m.moduleId} value={m.moduleId}>
              {m.title}
            </option>
          ))}
        </select>
      </div>

      {!selectedModuleId ? (
        <div>Select a module above to see submissions.</div>
      ) : loading ? (
        <div>Loading submissions…</div>
      ) : (
        <table className="w-full border mb-8">
          <thead className="bg-gray-100">
            <tr>
              <th className="p-2">Assignment Title</th>
              <th className="p-2">Student</th>
              <th className="p-2">Content</th>
              <th className="p-2">Submitted</th>
              <th className="p-2">Grade</th>
              <th className="p-2">Feedback</th>
              <th className="p-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {submissions.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-3 text-center text-gray-500">
                  No submissions for this module.
                </td>
              </tr>
            ) : (
              submissions.map((sub) => {
                const assign =
                  modules
                    .find((m) => m.moduleId === selectedModuleId)
                    ?.assignments
                    ?.find((a) => a.assignmentId === sub.assignmentId);
                return (
                  <tr key={sub.submissionId}>
                    <td className="p-2 font-semibold">{assign?.title}</td>
                    <td className="p-2">{sub.userId}</td>
                    <td className="p-2 max-w-xs">
                      <span className="block bg-gray-100 p-2 rounded text-sm">
                        {sub.content}
                      </span>
                    </td>
                    <td className="p-2">{new Date(sub.submittedAt).toLocaleString()}</td>
                    <td className="p-2">
                      <input
                        type="number"
                        min="0"
                        max="10"
                        className="border rounded px-2 py-1 w-16"
                        value={gradingValues[sub.submissionId]?.grade ?? sub.grade ?? ""}
                        onChange={e =>
                          handleGradingChange(sub.submissionId, "grade", e.target.value)
                        }
                      />
                    </td>
                    <td className="p-2">
                      <input
                        type="text"
                        className="border rounded px-2 py-1 w-32"
                        value={gradingValues[sub.submissionId]?.feedback ?? sub.feedback ?? ""}
                        onChange={e =>
                          handleGradingChange(sub.submissionId, "feedback", e.target.value)
                        }
                      />
                    </td>
                    <td className="p-2">
                      <button
                        className="bg-blue-600 text-white px-2 py-1 rounded"
                        onClick={() => handleGrade(sub)}
                      >
                        Save
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      )}
    </div>
  );
}
