import { useState } from 'react'
import HeroSectionOne from './components/hero-section'
import Footer from './components/Footer'
import Navbar from './components/Navbar'
import { BrowserRouter,Routes,Route } from 'react-router-dom'
import AllTests from './components/AllTests'
import AttemptTest from './components/AttemptTest'
import TestAttempts from './components/TestAttempts'
import SignupForm from './components/signup-form'
import LoginForm from './components/Login-Form'
import Dashboard from './components/Dashboard'
import CoursesPage from './components/CoursesPage'
import CourseDetailPage from './components/DetailCoursePage'


function App() {
  const [count, setCount] = useState(0)

  return (
    <BrowserRouter>
    <div className='w-full bg-white flex justify-between flex-col items-center pt-3 gap-2 '>
      <Navbar/>
      <Routes>
        <Route path='/' element={<HeroSectionOne/>} />
        <Route path='/register' element={<SignupForm/>} />
        <Route path='/login' element={<LoginForm/>} />
        <Route path='/dashboard' element={<Dashboard/>} />
        <Route path="/courses" element={<CoursesPage />} />
        <Route path="/courses/:courseId" element={<CourseDetailPage />} />
        <Route path='/getalltest' element={<AllTests/>} />
        <Route path='/attempt/:testId' element = {<AttemptTest/>}/>
        <Route path='/test/:testId/attempts' element = {<TestAttempts/>} />
      </Routes>
      <Footer/>
    </div>
    </BrowserRouter>
    
  )
}

export default App
