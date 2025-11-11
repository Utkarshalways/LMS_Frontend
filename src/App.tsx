import HeroSectionOne from './Pages/hero-section'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import SignupForm from './components/Auth/Signupform'
import LoginForm from './components/Auth/Login-Form'
import Dashboard from './Pages/Dashboard'
import CoursesPage from './components/Course/CoursesPage'
import CourseDetailPage from './components/Course/DetailCoursePage'
import CreateCoursePage from './components/Course/CreateCoursePage'
import RequireAuth from "./components/Auth/RequireAuth";
import UserProfilePage from './components/User/UserProfilePage'
import Layout from './components/Layout/layout'
import { instructorRoutes, adminRoutes, testRoutes } from './AppRoute'
import NotFoundPage from './Pages/NotFoundPage'
import { AuthProvider } from './context/AuthContext'
import RequiredRole from './components/Auth/RequiredRole'

function App() {
  return (
    <AuthProvider>

      <BrowserRouter>
        <div className='w-full bg-white flex flex-col'>
          <Routes>
            <Route path="/register" element={<SignupForm />} />
            <Route path="/login" element={<LoginForm />} />
            <Route path="/" element={<HeroSectionOne />} />

            {/* All other routes require authentication */}
            <Route element={<RequireAuth />}>

              <Route element={<Layout />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/courses" element={<CoursesPage />} />
                <Route path="/courses/:courseId" element={<CourseDetailPage />} />
                <Route path="/courses/new" element={<CreateCoursePage />} />
                <Route path="/me" element={<UserProfilePage />} />


                {testRoutes.map(({ path, element }) => (
                  <Route path={path} element={element} key={path} />
                ))}



                {adminRoutes.map(({ path, element }) => (
                  <Route path={path} element={
                    <RequiredRole allowedRoles={["admin"]}>
                      {element}
                    </RequiredRole>} key={path} />
                ))}

                {/* Instructor */}
                {instructorRoutes.map(({ path, element }) => (
                  <Route path={path} element={element} key={path} />
                ))}
              </Route>

            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Routes>

        </div>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;

