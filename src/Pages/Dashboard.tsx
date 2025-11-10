import React, { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../lib/api";
import { CiSearch } from "react-icons/ci";
import { API_BASE_URL } from "../config";
import type { Course } from "../types/course";
import CourseCard from "../components/ui/CourseCard";
import { Button } from "../components/ui/button";
import { HoverEffect } from "../components/ui/card-hover-effect";
import { useAuth } from "../context/AuthContext";
import { motion } from "motion/react";
import { useDebounce } from "../components/hook/useDebounce";


interface CourseProgressDto {
  courseProgressId: number;
  userId: string;
  courseId: number;
  courseName: string;
  status: string;
  lastProgressTime: string;
  currentModuleId?: number;
  currentModuleName: string;
  percentComplete?: number;
  moduleProgress: Array<any>;
}

interface CourseCardProps {
  course: Course;
  progress?: CourseProgressDto;
}


export default function Dashboard() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [userEnrollments, setUserEnrollments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMsg, setActionMsg] = useState("");
  // const [searchTerm, setSearchTerm] = useState("");
  const [progressList, setProgressList] = useState<CourseProgressDto[]>([]);
  const [username, setUsername] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");
const debouncedSearchTerm = useDebounce(searchTerm, 500);
  const navigate = useNavigate();
  const auth = useAuth();


  
  
  

  useEffect(() => {
    const token = localStorage.getItem("token");
    const userStr = localStorage.getItem("user");
    if (!userStr || !token) {
      navigate("/login");
      return;
    }
    setLoading(true);
    const user = JSON.parse(userStr);

    
    api.get(`/api/enrollment/by-user/${user.userId}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    .then(enrollRes => {
        setUserEnrollments(enrollRes.data);
        return api.get("/api/courses/filtered", {
          params: { search: debouncedSearchTerm },
          headers: { Authorization: `Bearer ${token}` }
        });
      })
      .then(courseRes => setCourses(courseRes.data))
      .catch(err => {
        if (err.response?.status === 401) navigate("/login");
        setError("Could not load courses or enrollments.");
      })
      .finally(() => setLoading(false));
      
  // console.log("this is my auth",auth);
  setUsername(auth.user?.username || "");
      
    }, [navigate, debouncedSearchTerm, actionMsg, auth.user?.username]);
    
    
    useEffect(() => {
      const token = localStorage.getItem("token");
      const userStr = localStorage.getItem("user");
      const user = userStr ? JSON.parse(userStr) : null;
      if (!user?.userId || !token) return;
      
      api.get(`/api/user/${user.userId}/all`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      .then(res =>{ setProgressList(res.data)
        console.log("this is my res",res);
      })
      .catch(() => {setError("Could not load progress")});
      // setUsername(auth.user.username);
    }, []);


  const enrolledCourseIds = new Set(
    userEnrollments.filter(e => e.status && e.status.toLowerCase() !== "pending").map(e => e.courseId)
  );

  const pendingCourseIds = new Set(
    userEnrollments.filter(e => e.status && e.status.toLowerCase() === "pending").map(e => e.courseId)
  );

  const enrolledCourses = courses.filter(course => enrolledCourseIds.has(course.courseId));
  const nonEnrolledCourses = courses.filter(course => !enrolledCourseIds.has(course.courseId));

  const enrollinCourse = async (courseId: number, userId: string, role: string) => {
    setActionMsg('');
    try {
      setActionMsg('');
      const token = localStorage.getItem('token');
      const status = role === "student" ? "pending" : "approved";
      await api.post(`/api/enrollment`, {
        courseId: courseId,
        userId: userId,
        status: status,
      }, { headers: { Authorization: `Bearer ${token}` } });
      setActionMsg(status === "pending" ? "Enrollment request sent!" : "Enrolled!!");
    } catch (error: any) {
      setActionMsg(error?.response?.data || 'Request failed');
    }
  }

  
  const getProgressForCourse = (courseId: number) =>
    progressList.find(p => p.courseId === courseId);



  const userStr = localStorage.getItem("user");
  const user = userStr ? JSON.parse(userStr) : {};
  const userRole = user.roles?.[0] ?? "";

  const hoverItems = enrolledCourses.map(course => ({
    node: <CourseCard course={course} progress={getProgressForCourse(course.courseId)}/>,
    link: `/courses/${course.courseId}`
  }));


  if (loading) {
  return (
    <div className="text-2xl text-black">
      loading....
    </div>
  );
}

if(error){
  return (
    <div className="text-2xl text-red-500">
      There might be some issue from server side.
    </div>
  );
}


  return (
    <motion.div
       
    className="w-full mx-14 p-8 shadow rounded-2xl  dark:shadow-white">
      <div className="mb-4 flex gap-2 justify-center items-center">
        <div className="relative w-full rounded-2xl">
          <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-gray-400">
            <CiSearch size={20} />
          </span>
          <input
            type="text"
            placeholder="Search courses..."
            className="pl-10 p-2 border rounded w-full focus:outline-none"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
        {/* <Button
          variant={"default"}
          onClick={() => setSearchTerm(searchTerm)}
          className="flex-1 rounded h-full px-4"
        >
          Search
        </Button> */}
      </div>

      
        <h2 className=" font-bold text-4xl text-gray-800 py-1 mb-2 dark:text-white"> Hi,<br/>Welcome {username}!</h2>
      

      <div className='mb-8 bg-green-50 p-4 rounded dark:bg-green-900'>
        <h3 className='text-2xl font-semibold mb-2 text-gray-800 dark:text-white'>Enrolled Courses</h3>
        {enrolledCourses.length > 0 ? (
          <HoverEffect items={hoverItems} className="gap-2" />
        ) : (
          <p className='text-gray-500 italic'>No enrolled courses yet.</p>
        )}
      </div>
        
      <div className="mt-10 bg-blue-50 rounded p-4 dark:bg-cyan-950">
        <h3 className='text-2xl font-semibold mx-4 text-gray-800 dark:text-white'>Available Courses</h3>

       
        <div className='flex flex-col gap-6'>
          {nonEnrolledCourses.map(course => {
            const pending = pendingCourseIds.has(course.courseId);
            return (
              <div
                key={course.courseId}
                className='bg-white shadow rounded-2xl p-4 hover:ring-2 m-4 hover:ring-blue-400 transition dark:bg-black flex  justify-center flex-col items-center'
              >
                <Link to={"/dashboard"} className='block w-full' style={{ textDecoration: 'none', color: 'inherit' }}>
                  <CourseCard course={course} />
                </Link>
              {/* Enrollment Logic: Same as original, but now in vertical layout */}
                {!pending && (  // If not pending, show button for non-enrolled
                  <div className='mt-4 w-full font-extralight  overflow-hidden rounded'>
                    {userRole === 'student' ? (
                      <Button
                        variant='secondary'
                        onClick={() => enrollinCourse(course.courseId, user.userId, userRole)}
                        className="w-full "
                      >
                        Ask for Enrollment
                      </Button>
                    ) : (
                      <Button
                        variant='default'
                        onClick={() => enrollinCourse(course.courseId, user.userId, userRole)}
                        className="w-full"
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
    </motion.div>
  );
}
