import React, { useEffect, useState } from "react";
import axios from "axios";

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

  if (loading) return <div className="text-center pt-20">Loading courses...</div>;
  if (error) return <div className="text-center pt-20 text-red-500">{error}</div>;
  if (!courses.length) return <div className="text-center pt-20">No courses found.</div>;

  return (
    <div className="max-w-4xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-8">All Courses</h1>
      <div className="space-y-8">
        {courses.map(course => (
          <div key={course.courseId} className="bg-white shadow rounded p-6">
            <div className="flex items-center space-x-4">
              <div className="text-2xl font-semibold">{course.title}</div>
              {!course.isPublished && (
                <span className="ml-auto text-sm bg-yellow-200 px-2 rounded">Unpublished</span>
              )}
            </div>
            <div className="mt-2 text-neutral-800">{course.description}</div>
            <div className="mt-4">
              <span className="font-bold">Modules:</span>
              {course.modules.length ? (
                <ul className="list-disc list-inside ml-4 mt-1">
                  {course.modules.map(mod => (
                    <li key={mod.moduleId}>
                      <span className="font-medium">{mod.title}</span>
                      {mod.description && <span className="ml-2 text-sm text-neutral-500">– {mod.description}</span>}
                    </li>
                  ))}
                </ul>
              ) : (
                <span className="ml-2 text-neutral-400">None</span>
              )}
            </div>
            <div className="mt-4">
              <span className="font-bold">Assignments:</span>
              {course.assignments.length ? (
                <ul className="list-disc list-inside ml-4 mt-1">
                  {course.assignments.map(assign => (
                    <li key={assign.assignmentId}>
                      {assign.title} <span className="text-sm text-neutral-500">– {assign.description}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <span className="ml-2 text-neutral-400">None</span>
              )}
            </div>
            <div className="mt-4">
              <span className="font-bold">Tests:</span>
              {course.tests.length ? (
                <ul className="list-disc list-inside ml-4 mt-1">
                  {course.tests.map(test => (
                    <li key={test.testId}>{test.title}</li>
                  ))}
                </ul>
              ) : (
                <span className="ml-2 text-neutral-400">None</span>
              )}
            </div>
            <div className="mt-4">
              <span className="font-bold">Enrollments:</span>
              {course.enrollments.length ? (
                <ul className="list-disc list-inside ml-4 mt-1">
                  {course.enrollments.map(enr => (
                    <li key={enr.enrollmentId}>
                      <span className="font-mono">{enr.userId}</span>
                      <span className="ml-2 text-xs px-2 rounded bg-blue-100">{enr.status}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <span className="ml-2 text-neutral-400">None</span>
              )}
            </div>
          </div>4 
        ))}
      </div>
    </div>
  );
}
