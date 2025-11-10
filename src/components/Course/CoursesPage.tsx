import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

interface ContentItem {
  // add fields if you show contentItems
}

interface Module {
  moduleId: number;
  title: string;
  description: string;
  courseId: number;
  contentItems: ContentItem[];
}

interface Assignment {
  assignmentId: number;
  title: string;
  description: string;
  courseId: number;
}

interface Test {
  testId: number;
  title: string;
  courseId: number;
}

interface Enrollment {
  enrollmentId: number;
  courseId: number;
  userId: string;
  status: string;
}

interface Course {
  courseId: number;
  title: string;
  description: string;
  isPublished: boolean;
  createdBy: string | null;
  createdAt: string;
  updatedAt: string | null;
  modules: Module[];
  assignments: Assignment[];
  tests: Test[];
  enrollments: Enrollment[];
}

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    axios.get("/api/Courses", {
      baseURL: "https://localhost:7159",
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    })
      .then(res => setCourses(res.data))
      .catch(() => setError("Could not load courses."))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center pt-20 dark:text-gray-100">Loading courses...</div>;
  if (error) return <div className="text-center pt-20 text-red-500 dark:text-red-400">{error}</div>;
  if (!courses.length) return <div className="text-center pt-20 dark:text-gray-100">No courses found.</div>;

  return (
    <div className="w-full mx-16 my-2 p-8 shadow dark:shadow-white rounded-2xl bg-blue-50 dark:bg-zinc-800">
      <h1 className="text-3xl font-bold mb-6 text-gray-900 dark:text-white">All Courses</h1>
      <div className="flex flex-col gap-4">
        {courses.map(course => (
          <Link
            key={course.courseId}
            to={`/courses/${course.courseId}/manage`}
            className="block bg-white dark:bg-zinc-900 shadow dark:shadow-lg w-full p-4 rounded hover:border hover:border-blue-100 dark:hover:border-blue-900 transition"
          >
            <div className="flex items-center space-x-4">
              <div className="text-2xl font-semibold text-gray-900 dark:text-gray-100">{course.title}</div>
              {!course.isPublished && (
                <span className="ml-auto text-sm bg-yellow-200 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-100 px-2 rounded">
                  Unpublished
                </span>
              )}
            </div>
            <div className="mt-2 text-neutral-800 dark:text-neutral-300">{course.description}</div>
            <div className="mt-4">
              <span className="font-bold text-gray-900 dark:text-gray-100">Modules:</span>
              <span className="ml-2 text-gray-700 dark:text-gray-300">{course.modules.length}</span>
              {course.modules.length ? (
                <ul className="list-disc list-inside ml-4 mt-1">
                  {course.modules.map(mod => (
                    <li key={mod.moduleId}>
                      <span className="font-medium text-gray-800 dark:text-gray-200">{mod.title}</span>
                      {mod.description && (
                        <span className="ml-2 text-sm text-neutral-500 dark:text-neutral-400">– {mod.description}</span>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <span className="ml-2 text-neutral-400 dark:text-neutral-500">None</span>
              )}
            </div>

            <div className="mt-4">
              <span className="font-bold text-gray-900 dark:text-gray-100">Tests: </span>
              <span className="ml-2 text-gray-700 dark:text-gray-300">{course.tests.length}</span>
              {course.tests.length ? (
                <ul className="list-disc list-inside ml-4 mt-1">
                  {course.tests.map(test => (
                    <li key={test.testId} className="text-gray-800 dark:text-gray-200">{test.title}</li>
                  ))}
                </ul>
              ) : (
                <span className="ml-2 text-neutral-400 dark:text-neutral-500">None</span>
              )}
            </div>
            <div className="mt-4">
              <span className="font-bold text-gray-900 dark:text-gray-100">Enrollments: </span>
              <span className="ml-2 text-gray-700 dark:text-gray-300">{course.enrollments.length}</span>
              {course.enrollments.length ? (
                <ul className="list-disc list-inside ml-4 mt-1">
                  {course.enrollments.map(enr => (
                    <li key={enr.enrollmentId}>
                      <span className="font-mono text-gray-700 dark:text-gray-200">{enr.userId}</span>
                      <span
                        className={`ml-2 text-xs px-2 rounded 
                          ${enr.status === "pending"
                            ? "bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-100"
                            : "bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-100"
                          }`}
                      >
                        {enr.status}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <span className="ml-2 text-neutral-400 dark:text-neutral-500">None</span>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
