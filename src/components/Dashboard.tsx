import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../lib/api";
import { API_BASE_URL } from "../config";
import type { Course } from "../types/course";

export default function Dashboard() {
    const [courses, setCourses] = useState<Course[]>([]);
    const [userEnrollments, setUserEnrollments] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [actionMsg, setActionMsg] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem("token");
        const userStr = localStorage.getItem("user");
        if (!userStr || !token) {
            navigate("/login");
            return;
        }
        const user = JSON.parse(userStr);

        // Fetch all courses
        api.get(`/api/courses`, { headers: { Authorization: `Bearer ${token}` } })
            .then(courseRes => {
                setCourses(courseRes.data);

                // Then, fetch all active enrollments for this user
                return api.get(`/api/enrollment/by-user/${user.userId}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
            })
            .then(enrollRes => {
                setUserEnrollments(enrollRes.data);
            })
            .catch(err => {
                if (err.response?.status === 401) navigate("/login");
                setError("Could not load courses or enrollments.");
            })
            .finally(() => setLoading(false));
    }, [navigate, actionMsg]);

    if (loading) return <div className="text-center pt-20">Loading dashboard...</div>;
    if (error) return <div className="text-center pt-20 text-red-500">{error}</div>;



    const enrolledCourseIds = new Set(
        userEnrollments.filter(e => e.status && e.status.toLowerCase() !== "pending").map(e => e.courseId)
    );

    const pendingCourseIds = new Set(
        userEnrollments.filter(e => e.status && e.status.toLowerCase() === "pending").map(e => e.courseId)
    );


    const userStr = localStorage.getItem("user");
    const user = userStr ? JSON.parse(userStr) : {};
    const userRole = user.roles?.[0] ?? ""; // you might use .includes()

    // Render all courses, with correct button if needed
    return (
        <div className="max-w-3xl mx-auto p-8">
            <h1 className="text-3xl font-bold mb-8">Course Dashboard</h1>
            {actionMsg && <div className="mb-4 text-green-700">{actionMsg}</div>}
            <div className="space-y-6">
                {courses.map(course => {
                    const enrolled = enrolledCourseIds.has(course.courseId);
                    const pending = pendingCourseIds.has(course.courseId);
                    return (
                        <div
                            key={course.courseId}
                            className="bg-white shadow rounded p-6 hover:ring-2 hover:ring-blue-400 transition"
                        >
                            <Link to={`/courses/${course.courseId}`} className="block" style={{ textDecoration: "none", color: "inherit" }}>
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
                            </Link>
                            {/* Enrolment logic below */}
                            {!enrolled && (
                                <div className="mt-4">
                                    {userRole === "student" ? (
                                        <button
                                            className="bg-blue-600 text-white px-4 py-2 rounded"
                                            onClick={async () => {
                                                setActionMsg("");
                                                try {
                                                    const token = localStorage.getItem("token");
                                                    await api.post(`/api/enrollment`, {
                                                        courseId: course.courseId,
                                                        userId: user.userId,
                                                        status: "pending",
                                                    }, { headers: { Authorization: `Bearer ${token}` } });
                                                    setActionMsg("Enrollment request sent!");
                                                } catch (error: any) {
                                                    setActionMsg(error?.response?.data || "Request failed");
                                                }
                                            }}
                                        >
                                            Ask for Enrollment
                                        </button>
                                    ) : (
                                        <button
                                            className="bg-green-600 text-white px-4 py-2 rounded"
                                            onClick={async () => {
                                                setActionMsg("");
                                                try {
                                                    const token = localStorage.getItem("token");
                                                    await api.post(`/api/enrollment`, {
                                                        courseId: course.courseId,
                                                        userId: user.userId,
                                                        status: "approved", // admin/instructor: immediate approval
                                                    }, { headers: { Authorization: `Bearer ${token}` } });
                                                    setActionMsg("Enrolled!");
                                                } catch (error: any) {
                                                    setActionMsg(error?.response?.data || "Enrollment failed");
                                                }
                                            }}
                                        >
                                            Enroll
                                        </button>
                                    )}
                                </div>
                            )}
                            {pending && (
                                <div className="mt-4 text-yellow-600 font-semibold">
                                    Enrollment request pending
                                </div>
                            )}
                            {enrolled && (
                                <div className="mt-4 text-green-700 font-semibold">
                                    You are enrolled
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
