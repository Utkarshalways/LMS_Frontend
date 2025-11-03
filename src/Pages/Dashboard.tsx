import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../lib/api";
import { API_BASE_URL } from "../config";
import type { Course } from "../types/course";
import CourseCard from "../components/ui/CourseCard";
import { Button } from "../components/ui/button";
import { HoverEffect } from "../components/ui/card-hover-effect";
import { useTheme } from "../context/ThemeContext";

export default function Dashboard() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [userEnrollments, setUserEnrollments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMsg, setActionMsg] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  const { dark, toggle } = useTheme();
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

  const enrolledCourses = courses.filter(course => enrolledCourseIds.has(course.courseId));
  const nonEnrolledCourses = courses.filter(course => !enrolledCourseIds.has(course.courseId));

  const filteredCourses = nonEnrolledCourses.filter(course =>
    course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (course.description && course.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );


  const enrollinCourse = async (courseId: number, userId: string, role: string) => {
    setActionMsg('');
    try {
      setActionMsg('');
      const token = localStorage.getItem('token');
      const status = role === "student"?"pending":"approved";
      await api.post(`/api/enrollment`, {
        courseId: courseId,
        userId: userId,
        status: status,
      }, { headers: { Authorization: `Bearer ${token}` } });
      setActionMsg(status==="pending"?"Enrollment request sent!":"Enrolled!!");
    } catch (error: any) {
      setActionMsg(error?.response?.data || 'Request failed');
    }
  }


const userStr = localStorage.getItem("user");
const user = userStr ? JSON.parse(userStr) : {};
const userRole = user.roles?.[0] ?? "";

const hoverItems = enrolledCourses.map(course => ({
  node: <CourseCard course={course} />,
  link: `/courses/${course.courseId}`
}));

return (
  <div className="w-full p-2">
    <div className='mb-8 bg-green-100 p-4 rounded'>
      <h3 className='text-2xl font-semibold mb-4 text-gray-800'>Enrolled Courses</h3>
      {enrolledCourses.length > 0 ? (
        <HoverEffect items={hoverItems} className="gap-4" />
      ) : (
        <p className='text-gray-500 italic'>No enrolled courses yet.</p>
      )}
    </div>

    <div>
      <h3 className='text-lg font-semibold mb-4 text-gray-800'>Available Courses</h3>
      <div className="mb-4 flex gap-2">
        <input
          type="text"
          placeholder="Search courses..."
          className="p-2 border rounded w-full"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />
        <Button
          variant={"default"}
          onClick={() => setSearchTerm(searchTerm)}
        >
          Search
        </Button>
      </div>
      <button onClick={toggle}>
      {dark ? "🌙" : "☀️"}
    </button>
      <div className='flex flex-col gap-6'>
        {filteredCourses.map(course => {
          const pending = pendingCourseIds.has(course.courseId);
          return (
            <div
              key={course.courseId}
              className='bg-white shadow rounded p-4 hover:ring-2 hover:ring-blue-400 transition'
            >
              <Link to={`/courses/${course.courseId}`} className='block' style={{ textDecoration: 'none', color: 'inherit' }}>
                <CourseCard course={course} />
              </Link>
              {/* Enrollment Logic: Same as original, but now in vertical layout */}
              {!pending && (  // If not pending, show button for non-enrolled
                <div className='mt-4'>
                  {userRole === 'student' ? (
                    <Button
                      variant='secondary'
                      onClick={()=> enrollinCourse(course.courseId,user.userId,userRole)}
                    >
                      Ask for Enrollment
                    </Button>
                  ) : (
                    <Button
                      variant='default'
                      onClick={()=> enrollinCourse(course.courseId,user.userId,userRole)}
                    >
                      Enroll
                    </Button>
                  )}
                </div>
              )}
              {pending && (  // Pending status for non-enrolled pending items
                <div className='mt-4 text-yellow-600 font-semibold bg-yellow-100 px-3 py-1 rounded'>
                  Enrollment request pending
                </div>
              )}
            </div>
          );
        })}
        {nonEnrolledCourses.length === 0 && (
          <p className='text-gray-500 italic'>No available courses.</p>
        )}
      </div>
    </div>
  </div>
);
}
