import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import axios from "axios";
import type { Course } from "../../types/someInterfaces";

export default function CourseDetailPage() {
  const { courseId } = useParams<{ courseId: string }>();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isEnrolled, setIsEnrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    const userStr = localStorage.getItem("user");
    if (!userStr) {
      // not logged in
      navigate("/login");
      return;
    }
    const user = JSON.parse(userStr);
    axios
      .get(`/api/Courses/${courseId}`, {
        baseURL: "https://localhost:7159",
        headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      })
      .then((res) => {
        setCourse(res.data);
        // Check if this user is enrolled
        const enrolled = res.data.enrollments.some(
          (enr: any) => enr.userId === user.userId
        );
        setIsEnrolled(enrolled);
      })
      .catch(() => setError("Could not load course details."))
      .finally(() => setLoading(false));
  }, [courseId, navigate]);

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
              <li key={mod.moduleId}>
                <div className="font-medium">{mod.title}</div>
                <div className="text-neutral-500 ml-2">{mod.description}</div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="ml-4 text-neutral-400">No modules yet.</div>
        )}
      </div>

      {/* Assignments */}
      <div className="mt-6">
        <div className="font-bold mb-2">Assignments:</div>
        {course.assignments.length ? (
          <ul className="list-disc list-inside ml-4">
            {course.assignments.map((assign) => (
              <li key={assign.assignmentId} className="flex items-center">
                <span className="font-medium">{assign.title}</span>
                <span className="ml-2 text-neutral-500">{assign.description}</span>
                <Link
                  to={`/assignments/${assign.assignmentId}`}
                  className="ml-4 text-blue-600 underline hover:text-blue-800"
                >
                  Go to Assignment
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="ml-4 text-neutral-400">None</div>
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
