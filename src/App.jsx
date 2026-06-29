import { Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import AdminDashboard from './pages/AdminDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import AttendancePage from './pages/AttendancePage';
import AssessmentPage from './pages/AssessmentPage';
import GuardianPortal from './pages/GuardianPortal';
import StudentReportPage from './pages/StudentReportPage';
import AdminClassesPage from './pages/AdminClassesPage';
import DashboardLayout from './layouts/DashboardLayout';
import GuardianLayout from './layouts/GuardianLayout';

import AdminStudentsPage from './pages/AdminStudentsPage';
import GuardianWrapper from './pages/GuardianWrapper';
import StaffLoginPage from './pages/StaffLoginPage';
import TeacherSignupPage from './pages/TeacherSignupPage';
import TeacherHistoryPage from './pages/TeacherHistoryPage';

function App() {
  return (
    <Routes>
      {/* Root is now Guardian Portal */}
      <Route path="/" element={<GuardianWrapper />} />
      <Route path="/guardian" element={<GuardianWrapper />} />
      <Route path="/guardian/report/:guardianId" element={<StudentReportPage />} />

      {/* Auth Routes */}
      <Route path="/login" element={<StaffLoginPage />} />
      <Route path="/signup/teacher" element={<TeacherSignupPage />} />

      {/* Admin Routes */}
      <Route path="/admin" element={<DashboardLayout role="admin" />}>
        <Route index element={<AdminDashboard />} />
        <Route path="classes" element={<AdminClassesPage />} />
        <Route path="students" element={<AdminStudentsPage />} />
      </Route>

      {/* Teacher Routes */}
      <Route path="/teacher" element={<DashboardLayout role="teacher" />}>
        <Route index element={<TeacherDashboard />} />

        {/* Helper routes for sidebar navigation - redirect or show dashboard to pick class */}
        <Route path="attendance" element={<TeacherDashboard />} />
        <Route path="assessment" element={<TeacherDashboard />} />

        <Route path="attendance/:classId/:sectionId" element={<AttendancePage />} />
        <Route path="assessment/:classId/:sectionId" element={<AssessmentPage />} />
        <Route path="history" element={<TeacherHistoryPage />} />
      </Route>
    </Routes>
  );
}


export default App;
