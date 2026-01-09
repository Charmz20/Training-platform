import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import CourseCatalog from './pages/CourseCatalog';
import CourseDetail from './pages/CourseDetail';
import LearningModule from './pages/LearningModule';
import Certifications from './pages/Certifications';
import EnhancedAdminDashboard from './pages/EnhancedAdminDashboard';
import StudentDashboard from './pages/StudentDashboard';
import InstructorDashboard from './pages/InstructorDashboard';
import StudentAssignments from './pages/StudentAssignments';
import InstructorAssignments from './pages/InstructorAssignments';
import Pricing from './pages/Pricing';
import RoleSelection from './pages/RoleSelection';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import CertificateVerify from './pages/CertificateVerify';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/get-started" element={<RoleSelection />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/courses" element={<CourseCatalog />} />
          <Route path="/courses/:id" element={<CourseDetail />} />
          <Route path="/learning/:courseId" element={<LearningModule />} />
          <Route path="/certifications" element={<Certifications />} />
          <Route path="/verify/:certificateNumber" element={<CertificateVerify />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/dashboard/student" element={<StudentDashboard />} />
          <Route path="/dashboard/instructor" element={<InstructorDashboard />} />
          <Route path="/courses/:courseId/assignments" element={<StudentAssignments />} />
          <Route path="/instructor/courses/:courseId/assignments" element={<InstructorAssignments />} />
          <Route path="/admin" element={<EnhancedAdminDashboard />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
