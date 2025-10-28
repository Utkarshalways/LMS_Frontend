import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../lib/api"; // Your configured axios instance
import { API_BASE_URL } from "../config";
import { Link } from "react-router-dom";

interface Module {
  moduleId: number;
  title: string;
}
interface Course {
  courseId: number;
  name: string;
  modules: Module[];
}

export default function Dashboard() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token");
    const userStr = localStorage.getItem("user");
    if (!userStr || !token) {
      navigate("/login");
      return;
    }
    const user = JSON.parse(userStr);

    // 1. Fetch all active enrollments for this user
    api.get(`/api/enrollment/by-user/${user.userId}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(enrollRes => {
        const enrollments = enrollRes.data;
        if (!enrollments.length) {
          setCourses([]);
          setLoading(false);
          return;
        }
        // 2. For each enrollment, fetch the full course with module info
        const coursePromises = enrollments.map((enroll: any) =>
          api.get(`/api/courses/${enroll.courseId}`, {
            headers: { Authorization: `Bearer ${token}` }
          }).then(courseRes => courseRes.data)
        );
        Promise.all(coursePromises)
          .then(setCourses)
          .catch(() => setError("Error loading courses"))
          .finally(() => setLoading(false));
      })
      .catch(err => {
        if (err.response?.status === 401) navigate("/login");
        setError("Could not load enrollments.");
        setLoading(false);
      });
  }, [navigate]);

  if (loading) return <div className="text-center pt-20">Loading dashboard...</div>;
  if (error) return <div className="text-center pt-20 text-red-500">{error}</div>;
  if (!courses.length) return <div className="text-center pt-20">No enrolled courses.</div>;

  return (
    <div className="max-w-3xl mx-auto p-8">
      <h1 className="text-3xl font-bold mb-8">My Enrolled Courses</h1>
      <div className="space-y-6">
        {courses.map(course => {
            console.log(course);
        return (
<Link
  to={`/courses/${course.courseId}`}
  className="block mb-6"
  style={{ textDecoration: "none", color: "inherit" }}
>
  <div className="bg-white shadow rounded p-6 hover:ring-2 hover:ring-blue-400 transition">
    <div className="text-xl font-semibold">{course.title}</div>
    <div className="mt-1 text-gray-600">{course.description}</div>
    <div className="text-sm text-neutral-400 mt-1">
      Created by: <span className="font-bold">{course.createdBy}</span>
      {" | "}
      Created at: {course.createdAt ? course.createdAt.substring(0, 10) : "-"}
    </div>
    <div className="mt-4">
      <span className="font-bold">Modules:</span>
      {course.modules?.length ? (
        <ul className="list-disc list-inside ml-4 mt-2">
          {course.modules.map(mod => (
            <li key={mod.moduleId}>{mod.title}</li>
          ))}
        </ul>
      ) : <div className="ml-4 text-gray-400">No modules.</div>}
    </div>
    {/* ...Assignments and Tests section as before */}
  </div>
</Link>

        );
    })}
      </div>
    </div>
  );
}
