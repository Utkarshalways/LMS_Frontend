import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import axios from "axios";
import type { Course } from "../../types/someInterfaces";
import { API_BASE_URL } from "../../config";
import type { ContentItem } from "../../types/someInterfaces";
import { Button } from "../ui/button";

export default function CourseDetailPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [count, setCount] = useState(0);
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
        console.log("Submission map", submissionMap);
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


  const handleDeleteAssignment = async (submission, assignmentId) => {
    if (!window.confirm("Are you sure you want to delete your submission?")) return;
    setSubLoading(true);
    setSubError("");
    try {

      console.log("I am here");
      await axios.delete(`/api/AssignmentSubmission/${submission.submissionId}`, {
        baseURL: API_BASE_URL,
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` }
      });
      // Remove from submissions map (or refetch)
      setSubmissions((prev) => ({ ...prev, [assignmentId]: undefined }));
      setPendingInputs(inputs => ({ ...inputs, [assignmentId]: "" }));
      // You could also refetch all submissions or reload the page if you wish
      // window.location.reload();
    } catch {
      setSubError("Could not delete submission.");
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

  console.log(course)

  return (
    <div className="bg-green-50 rounded shadow px-8 py-8 w-full mx-8 mt-6 dark:text-white dark:bg-green-950">
      {/* Header */}
      <h1 className="text-2xl font-bold mb-2">{course.title}</h1>
      <div className="text-lg font-semibold mb-2 text-neutral-800 dark:text-neutral-300 dark:font-medium">{course.description}</div>
      <div className="text-sm font-medium text-neutral-500">total module: {course.modules.length}</div>
      {!course.isPublished && (
        <span className="text-xs bg-yellow-200 px-2 py-1 rounded font-semibold mb-4 inline-block">Unpublished</span>
      )}

      {/* Modules */}
      {course.modules.length ? (
        course.modules.map((mod) => (
          <div key={mod.moduleId} className="bg-blue-50 shadow-sm rounded-lg p-6 my-6 dark:bg-blue-950">
            <div className="font-bold text-lg mb-1">Module {mod.title && `: ${mod.title}`}</div>
            {mod.description && (
              <div className="text-gray-700 mb-4 dark:text-neutral-300">{mod.description}</div>
            )}


            {/* Content Items section */}
            {mod.contentItems && mod.contentItems.length > 0 ? (
              <div className="mb-8">
                <div className="font-bold">Content:</div>
                <ul className=" space-y-2">
                  {mod.contentItems.map((ci: ContentItem) => (
                    <li key={ci.contentItemId} className="py-2">
                      <div className="font-light text-shadow-rose-950 text-blue-400 underline"> <a target="_blank" href={ci.content}>{ci.title}</a> </div>

                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="ml-2 mb-6 text-neutral-400 text-sm">No content items yet.</div>
            )}


            {/* Assignments */}
            {mod.assignments && mod.assignments.length > 0 ? (
              <div className="mb-2">
                <div className="font-bold mb-3">Assignments:</div>
                {mod.assignments.map((assign) => {
                  const submission = submissions[assign.assignmentId];
                  // console.log(submission);
                  const isEditable = !submission || submission.grade === null;


                  return (
                    <div key={assign.assignmentId} className="mb-6 border rounded-lg bg-white dark:bg-transparent  p-4 shadow">
                      <div className="font-medium mb-2">{assign.title}</div>
                      <div className="text-neutral-500 mb-4">{assign.description}</div>
                      {/* Submission UI */}
                      <div>
                        {subLoading && <div className="text-sm text-gray-400">Submitting…</div>}
                        {subError && <div className="text-sm text-red-600">{subError}</div>}

                        {isEditable ? (


                          <form
                            onSubmit={e => {
                              e.preventDefault();
                              if (!submission) handleSubmitAssignment(assign.assignmentId);
                              else handleEditAssignment(submission, assign.assignmentId);
                            }}
                            className="space-y-2"
                          >
                            <label className="block text-base font-semibold mb-1">
                              {submission ? "Edit your submission" : "Submit your assignment:"}
                            </label>
                            <textarea
                              className="w-full border rounded px-3 py-2 text-sm"
                              rows={4}
                              value={pendingInputs[assign.assignmentId] !== undefined
                                ? pendingInputs[assign.assignmentId]
                                : submission?.content || ""}
                              onChange={e =>
                                handleSubmissionChange(assign.assignmentId, e.target.value)
                              }
                              placeholder="Type your answer here..."
                              required
                            />

                            <div className="flex items-center gap-6">

                              <Button
                                type="submit"
                                className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded font-medium transition"
                              >
                                {submission ? "Update" : "Submit"}
                              </Button>

                              <Button
                                className=" rounded"
                                onClick={() => handleDeleteAssignment(submission, assign.assignmentId)}
                                variant={"destructive"}
                              >
                                Delete Submission
                              </Button>
                            </div>
                          </form>

                        ) : (
                          <div className="bg-gray-50 border mt-2 p-3 rounded dark:bg-transparent dark:text-white">
                            <div className="mb-1">
                              <span className="font-bold">Your submission: </span>
                              <span className="block pt-1 text-gray-700">{submission?.content}</span>
                            </div>
                            {submission?.grade !== undefined && (
                              <div className="text-green-700 font-semibold mt-2">
                                Grade: <span>{submission.grade}</span>
                              </div>
                            )}
                            {submission?.feedback && (
                              <div className="text-gray-800 mt-2 text-sm dark:text-gray-200">
                                <span className="font-semibold dark:text-white">Feedback:</span> {submission.feedback}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="ml-2 text-neutral-400 text-sm">No assignments yet.</div>
            )}


          </div>
        ))
      ) : (
        <div className="ml-4 text-neutral-400 mt-10">No modules yet.</div>
      )}

      {/* Tests */}
      <div className="mt-8">
        <div className="font-bold mb-2 text-lg">Tests: </div>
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
