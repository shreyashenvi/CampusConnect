import { Routes, Route } from 'react-router-dom';
import PublicLayout from './components/layout/PublicLayout';
import DashboardLayout from './components/layout/DashboardLayout';
import ProtectedRoute from './components/layout/ProtectedRoute';

import LandingPage from './pages/LandingPage';
import InternshipDiscovery from './pages/InternshipDiscovery';
import InternshipDetails from './pages/InternshipDetails';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import NotFoundPage from './pages/NotFoundPage';
import MessagesPage from './pages/MessagesPage';
import NotificationsPage from './pages/NotificationsPage';

import StudentDashboard from './pages/student/StudentDashboard';
import MyApplications from './pages/student/MyApplications';
import SavedInternships from './pages/student/SavedInternships';
import StudentProfile from './pages/student/StudentProfile';

import RecruiterDashboard from './pages/recruiter/RecruiterDashboard';
import ManageListings from './pages/recruiter/ManageListings';
import CreateListing from './pages/recruiter/CreateListing';
import EditListing from './pages/recruiter/EditListing';
import ViewApplications from './pages/recruiter/ViewApplications';
import CompanyProfile from './pages/recruiter/CompanyProfile';

import AdminDashboard from './pages/admin/AdminDashboard';
import ManageInternships from './pages/admin/ManageInternships';
import ManageUsers from './pages/admin/ManageUsers';
import ManageApplications from './pages/admin/ManageApplications';
import ManageReports from './pages/admin/ManageReports';

import { ROLES } from './utils/constants';

export default function App() {
  return (
    <Routes>
      {/* ---------- Public site ---------- */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/internships" element={<InternshipDiscovery />} />
        <Route path="/internships/:id" element={<InternshipDetails />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      </Route>

      {/* ---------- Shared authenticated pages (any role) ---------- */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/messages" element={<MessagesPage />} />
          <Route path="/notifications" element={<NotificationsPage />} />
        </Route>
      </Route>

      {/* ---------- Student ---------- */}
      <Route element={<ProtectedRoute roles={[ROLES.STUDENT]} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/student/dashboard" element={<StudentDashboard />} />
          <Route path="/student/applications" element={<MyApplications />} />
          <Route path="/student/saved" element={<SavedInternships />} />
          <Route path="/student/profile" element={<StudentProfile />} />
        </Route>
      </Route>

      {/* ---------- Recruiter ---------- */}
      <Route element={<ProtectedRoute roles={[ROLES.RECRUITER]} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/recruiter/dashboard" element={<RecruiterDashboard />} />
          <Route path="/recruiter/listings" element={<ManageListings />} />
          <Route path="/recruiter/listings/new" element={<CreateListing />} />
          <Route path="/recruiter/listings/:id/edit" element={<EditListing />} />
          <Route path="/recruiter/applications" element={<ViewApplications />} />
          <Route path="/recruiter/profile" element={<CompanyProfile />} />
        </Route>
      </Route>

      {/* ---------- Admin ---------- */}
      <Route element={<ProtectedRoute roles={[ROLES.ADMIN]} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/internships" element={<ManageInternships />} />
          <Route path="/admin/users" element={<ManageUsers />} />
          <Route path="/admin/applications" element={<ManageApplications />} />
          <Route path="/admin/reports" element={<ManageReports />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
