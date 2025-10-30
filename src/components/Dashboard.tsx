import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../lib/api";
import { API_BASE_URL } from "../config";
import type { Course } from "../types/course";
import CourseCard from "./ui/CourseCard";
import { Button } from "./ui/button";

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


    const enrolledCourses = courses.filter(course => enrolledCourseIds.has(course.courseId));
    const nonEnrolledCourses = courses.filter(course => !enrolledCourseIds.has(course.courseId));


    const userStr = localStorage.getItem("user");
    const user = userStr ? JSON.parse(userStr) : {};
    const userRole = user.roles?.[0] ?? "";
    console.log(courses);
 
    return (
    <div className="w-full p-2">
  <div className='mb-8 bg-green-200 p-4 rounded'>
  <h3 className='text-2xl font-semibold mb-4 text-gray-800'>Enrolled Courses</h3>
  {enrolledCourses.length > 0 ? (
    <div className='grid grid-cols-2 gap-4 '>
      {enrolledCourses.map(course => (
        <div key={course.courseId} className=' bg-white shadow rounded-2xl flex flex-col justify-between p-4 hover:ring-2 hover:ring-blue-400 transition'>  {/* Fixed with for cards in row; adjust as needed */}
          <Link to={`/courses/${course.courseId}`} className='block w-full' style={{ textDecoration: 'none', color: 'inherit' }}>
            <CourseCard course={course}  />
          </Link>
          <Button variant={"outline"} className="text-green-400">  
            You are enrolled
          </Button>
        </div>
      ))}
    </div>
  ) : (
    <p className='text-gray-500 italic'>No enrolled courses yet.</p>
  )}
</div>

<div>
  <h3 className='text-lg font-semibold mb-4 text-gray-800'>Available Courses</h3>
  <div className='flex flex-col gap-6'>  {/* Vertical stack */}
    {nonEnrolledCourses.map(course => {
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
                  onClick={async () => {
                    setActionMsg('');
                    try {
                      const token = localStorage.getItem('token');
                      await api.post(`/api/enrollment`, {
                        courseId: course.courseId,
                        userId: user.userId,
                        status: 'pending',
                    }, { headers: { Authorization: `Bearer ${token}` } });
                      setActionMsg('Enrollment request sent!');
                    } catch (error: any) {
                      setActionMsg(error?.response?.data || 'Request failed');
                    }
                  }}
                >
                  Ask for Enrollment
                </Button>
              ) : (
                <Button
                variant='default'
                onClick={async () => {
                    setActionMsg('');
                    try {
                      const token = localStorage.getItem('token');
                      await api.post(`/api/enrollment`, {
                        courseId: course.courseId,
                        userId: user.userId,
                        status: 'approved',  // Immediate for admin/instructor
                    }, { headers: { Authorization: `Bearer ${token}` } });
                      setActionMsg('Enrolled!');
                    } catch (error: any) {
                      setActionMsg(error?.response?.data || 'Enrollment failed');
                    }
                  }}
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
