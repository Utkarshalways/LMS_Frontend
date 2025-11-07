// import HeroSectionOne from './Pages/hero-section'
// import Footer from './components/ui/Footer'
// import Navbar from './components/Navbar'
// import { BrowserRouter,Routes,Route } from 'react-router-dom'
import AllTests from './components/tests/AllTests'
import AttemptTest from './components/tests/AttemptTest'
import TestAttempts from './components/tests/TestAttempts'
// import SignupForm from './components/Auth/signup-form'
// import LoginForm from './components/Auth/Login-Form'
// import Dashboard from './Pages/Dashboard'
// import CoursesPage from './components/Course/CoursesPage'
// import CourseDetailPage from './components/Course/DetailCoursePage'
// import CreateCoursePage from './components/Course/CreateCoursePage'
import AdminPanel from './components/Admin/AdminPanel'
import UsersManagement from './components/Admin/UsersManagement'
import CourseManagementPage from './components/Instructor/CourseManagementSystem'
// import RequireAuth from "./components/Auth/RequireAuth";
import PendingEnrollmentsPage from './components/Instructor/PendingEnrollmentsPage'
import ModuleManagementPage from './components/Instructor/ModuleManagementSystem'
// import UserProfilePage from './components/User/UserProfilePage'
import AssignmentReviewPage from './components/Instructor/AssignmentReviewPage'
// import Layout from './components/Layout/layout'
import TestManagementPage from './components/Instructor/TestManagementPage'



export const instructorRoutes = [
  { path: "/courses/:courseId/manage", element: <CourseManagementPage /> },
  { path: "/instructor/pending-enrollments", element: <PendingEnrollmentsPage /> },
  { path: "/courses/:courseId/modules/manage", element: <ModuleManagementPage /> },
  { path: "/courses/:courseId/assignments/review", element: <AssignmentReviewPage /> },
  { path: "/courses/:courseId/managetest", element: <TestManagementPage /> }
];

export const adminRoutes = [
  { path: "/admin", element: <AdminPanel /> },
  { path: "/admin/users", element: <UsersManagement /> }
];

export const testRoutes = [
  { path: "/getalltest", element: <AllTests /> },
  { path: "/attempt/:testId", element: <AttemptTest /> },
  { path: "/test/:testId/attempts", element: <TestAttempts /> }
];


