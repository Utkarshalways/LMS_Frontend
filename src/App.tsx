import HeroSectionOne from './Pages/hero-section'
import Footer from './components/ui/Footer'
// import Navbar from './components/Navbar'
import { BrowserRouter,Routes,Route } from 'react-router-dom'
import AllTests from './components/tests/AllTests'
import AttemptTest from './components/tests/AttemptTest'
import TestAttempts from './components/tests/TestAttempts'
import SignupForm from './components/Auth/signup-form'
import LoginForm from './components/Auth/Login-Form'
import Dashboard from './Pages/Dashboard'
import CoursesPage from './components/Course/CoursesPage'
import CourseDetailPage from './components/Course/DetailCoursePage'
import CreateCoursePage from './components/Course/CreateCoursePage'
import AdminPanel from './components/Admin/AdminPanel'
import UsersManagement from './components/Admin/UsersManagement'
import CourseManagementPage from './components/Instructor/CourseManagementSystem'
import RequireAuth from "./components/Auth/RequireAuth";
import PendingEnrollmentsPage from './components/Instructor/PendingEnrollmentsPage'
import ModuleManagementPage from './components/Instructor/ModuleManagementSystem'
import UserProfilePage from './components/User/UserProfilePage'
import AssignmentReviewPage from './components/Instructor/AssignmentReviewPage'
import Layout from './components/Layout/layout'
import TestManagementPage from './components/Instructor/TestManagementPage'

// ...rest of your imports

function App() {
  return (
    <BrowserRouter>
      <div className='w-full bg-white flex flex-col'>
        {/* <Navbar /> */}
        <Routes>
          <Route path="/register" element={<SignupForm />} />
          <Route path="/login" element={<LoginForm />} />
            <Route path="/" element={<HeroSectionOne />} />

          {/* All other routes require authentication */}
          <Route element={<RequireAuth />}>
          <Route element={<Layout/>}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/courses" element={<CoursesPage />} />
            <Route path="/courses/:courseId" element={<CourseDetailPage />} />
            <Route path="/courses/new" element={<CreateCoursePage />} />
            <Route path='/getalltest' element={<AllTests />} />
            <Route path='/attempt/:testId' element={<AttemptTest />} />
            <Route path='/test/:testId/attempts' element={<TestAttempts />} />
            <Route path='/admin/users' element={<UsersManagement />} />
            <Route path='/courses/:courseId/manage' element={<CourseManagementPage />} />
            <Route path="/admin" element={<AdminPanel />} />
            <Route path="/instructor/pending-enrollments" element={<PendingEnrollmentsPage />} />
            <Route path="/courses/:courseId/modules/manage" element={<ModuleManagementPage />} />
            <Route path="/courses/:courseId/assignments/review" element={<AssignmentReviewPage />} />
            <Route path="/me" element={<UserProfilePage />} />
            <Route path='/courses/:courseId/managetest' element={<TestManagementPage/>}/>
          </Route>
          </Route>
        </Routes>
      
      </div>
    </BrowserRouter>
  );
}

export default App;

