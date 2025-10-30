import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import axios from "axios";
import type { Course } from "../../types/someInterfaces";
import { API_BASE_URL } from "../../config";

export default function CourseDetailPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isEnrolled, setIsEnrolled] = useState(false);
  const navigate = useNavigate();

  // Submission state
  const [submissions, setSubmissions] = useState<{ [assignmentId: number]: any }>({});
  const [subLoading, setSubLoading] = useState(false);
  const [subError, setSubError] = useState("");
  const [pendingInputs, setPendingInputs] = useState<{ [assignmentId: number]: string }>({});

  // Get current user
  const userStr = localStorage.getItem("user");
  const user = userStr ? JSON.parse(userStr) : null;
  const userId = user?.userId;

  // Fetch course details and enrollment check
  useEffect(() => {
    const token = localStorage.getItem("token");
    const userStr = localStorage.getItem("user");
    if (!userStr) {
      navigate("/login");
      return;
    }
    const user = JSON.parse(userStr);
    axios
      .get(`/api/Courses/${courseId}`, {
        baseURL: API_BASE_URL,
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      })
      .then((res) => {
        setCourse(res.data);
        const enrolled = res.data.enrollments.some(
          (enr: any) => enr.userId === user.userId
        );
        setIsEnrolled(enrolled);
      })
      .catch(() => setError("Could not load course details."))
      .finally(() => setLoading(false));
  }, [courseId, navigate]);

  // Fetch submissions for current user for all assignments
  useEffect(() => {
    if (!course || !userId) return;
    setSubLoading(true);
    setSubError("");
    const assignmentIds: number[] =
      course.modules.flatMap((mod: any) =>
        (mod.assignments || []).map((assign: any) => assign.assignmentId)
      );
    // fetch all submissions for this user, index by assignmentId
    axios
      .get(`/api/AssignmentSubmission/by-user/${userId}`, {
        baseURL: API_BASE_URL,
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
      })
      .then(res => {
        const submissionMap: { [assignmentId: number]: any } = {};
        assignmentIds.forEach((aid) => {
          const sub = res.data.find((s: any) => s.assignmentId === aid);
          submissionMap[aid] = sub;
        });
        setSubmissions(submissionMap);
      })
      .catch(() => setSubError("Could not load submissions."))
      .finally(() => setSubLoading(false));
  }, [course, userId]);

  // Handle textarea/input for submission per assignment
  const handleSubmissionChange = (assignmentId: number, value: string) => {
    setPendingInputs(inputs => ({ ...inputs, [assignmentId]: value }));
  };

  // Submit new assignment answer
  const handleSubmitAssignment = async (assignmentId: number) => {
    setSubLoading(true);
    setSubError("");
    try {
      await axios.post(`/api/AssignmentSubmission`, {
        assignmentId,
        userId,
        content: pendingInputs[assignmentId] ?? "",
      }, {
        baseURL: API_BASE_URL,
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
      });
      setPendingInputs(inputs => ({ ...inputs, [assignmentId]: "" }));
      window.location.reload(); // or re-fetch only submissions for better UX
    } catch {
      setSubError("Could not submit assignment.");
    }
    setSubLoading(false);
  };

  // Edit assignment answer (if not graded)
  const handleEditAssignment = async (submission: any, assignmentId: number) => {
    setSubLoading(true);
    setSubError("");
    try {
      await axios.put(`/api/AssignmentSubmission/${submission.submissionId}`, {
        submissionId: submission.submissionId,
        content: pendingInputs[assignmentId] ?? submission.content,
      }, {
        baseURL: API_BASE_URL,
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
      });
      setPendingInputs(inputs => ({ ...inputs, [assignmentId]: "" }));
      window.location.reload(); // or refetch submissions only
    } catch {
      setSubError("Could not update submission.");
    }
    setSubLoading(false);
  };

  if (loading) return <div className="text-center pt-20">Loading course...</div>;
  if (error) return <div className="text-center pt-20 text-red-500">{error}</div>;
  if (!course) return <div className="text-center pt-20">Course not found.</div>;
  if (!isEnrolled) {
    return (
      <div className="text-center pt-20 text-red-700 text-lg">
        You are not enrolled in this course.
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-8">
      <div className="flex items-center space-x-2 mb-6">
        <h1 className="text-3xl font-bold">{course.title}</h1>
        {!course.isPublished && (
          <span className="text-sm bg-yellow-200 px-2 rounded">Unpublished</span>
        )}
      </div>
      <div className="mb-4 text-neutral-800">{course.description}</div>

      {/* Modules */}
      <div className="mt-6">
        <div className="font-bold mb-2">Modules:</div>
        {course.modules.length ? (
          <ul className="list-disc list-inside ml-4">
            {course.modules.map((mod) => (
              <li key={mod.moduleId} className="mb-4">
                <div className="font-medium">{mod.title}</div>
                <div className="text-neutral-500 ml-2">{mod.description}</div>

                {/* Nested Assignments List */}
                {mod.assignments && mod.assignments.length > 0 ? (
                  <div className="ml-2 mt-2">
                    <div className="text-sm font-semibold">Assignments:</div>
                    <ul className="list-decimal list-inside ml-4">
                      {mod.assignments.map((assign) => {
                        const submission = submissions[assign.assignmentId];
                        const isEditable = !submission || submission.status !== "graded";
                        return (
                          <li key={assign.assignmentId}>
                            <div className="font-medium">{assign.title}</div>
                            <div className="text-neutral-500 ml-2">{assign.description}</div>
                            <div className="ml-2 mt-1 border rounded px-4 py-2 bg-gray-50">
                              {subLoading && <div className="text-sm text-gray-400">Submitting…</div>}
                              {subError && <div className="text-sm text-red-600">{subError}</div>}

                              {/* Show form if no submission or not graded */}
                              {isEditable ? (
                                <form
                                  onSubmit={e => {
                                    e.preventDefault();
                                    if (!submission)
                                      handleSubmitAssignment(assign.assignmentId);
                                    else
                                      handleEditAssignment(submission, assign.assignmentId);
                                  }}>
                                  <label className="block mb-1 text-sm font-bold">
                                    {submission ? "Edit your submission" : "Submit your assignment:"}
                                  </label>
                                  <textarea
                                    className="w-full border rounded px-2 py-1 text-sm"
                                    rows={3}
                                    value={pendingInputs[assign.assignmentId] !== undefined
                                      ? pendingInputs[assign.assignmentId]
                                      : submission?.content || ""}
                                    onChange={e =>
                                      handleSubmissionChange(assign.assignmentId, e.target.value)
                                    }
                                    required
                                  />
                                  <button
                                    type="submit"
                                    className="bg-blue-600 text-white py-1 px-3 rounded mt-2"
                                  >
                                    {submission ? "Update Submission" : "Submit"}
                                  </button>
                                </form>
                              ) : (
                                <div>
                                  <div className="mb-1">
                                    <span className="font-bold">Your submission:</span> <br />
                                    <span className="block bg-gray-100 p-2 mt-1 rounded text-sm">{submission?.content}</span>
                                  </div>
                                  {submission?.grade !== undefined && (
                                    <div className="text-green-700 font-semibold mt-1">
                                      Grade: <span>{submission.grade}</span>
                                    </div>
                                  )}
                                  {submission?.feedback && (
                                    <div className="text-sm mt-1">
                                      <span className="font-semibold text-gray-700">Feedback:</span>{" "}
                                      {submission.feedback}
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                ) : (
                  <div className="ml-2 text-neutral-400 text-sm">No assignments.</div>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <div className="ml-4 text-neutral-400">No modules yet.</div>
        )}
      </div>

      {/* Tests */}
      <div className="mt-6">
        <div className="font-bold mb-2">Tests:</div>
        {course.tests.length ? (
          <ul className="list-disc list-inside ml-4">
            {course.tests.map((test) => (
              <li key={test.testId} className="flex items-center">
                <span className="font-medium">{test.title}</span>
                <Link
                  to={`/attempt/${test.testId}`}
                  className="ml-4 text-blue-600 underline hover:text-blue-800"
                >
                  Attempt Test
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="ml-4 text-neutral-400">None</div>
        )}
      </div>
    </div>
  );
}
