import { Routes, Route, Navigate } from 'react-router-dom';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import LoginPage from '../pages/LoginPage.jsx';
import RegisterPage from '../pages/RegisterPage.jsx';
import DashboardPage from '../pages/DashboardPage.jsx';
import LeadsPage from '../pages/LeadsPage.jsx';
import LeadDetailsPage from '../pages/LeadDetailsPage.jsx';
import AddLeadPage from '../pages/AddLeadPage.jsx';
import TasksPage from '../pages/TasksPage.jsx';
import TeamPerformancePage from '../pages/TeamPerformancePage.jsx';
import AnalyticsPage from '../pages/AnalyticsPage.jsx';
import ProfilePage from '../pages/ProfilePage.jsx';
import SettingsPage from '../pages/SettingsPage.jsx';
import UsersPage from '../pages/UsersPage.jsx';
import UserFormPage from '../pages/UserFormPage.jsx';
import NotFoundPage from '../pages/NotFoundPage.jsx';
import PrivateRoute from '../components/PrivateRoute.jsx';
import AdminRoute from '../components/AdminRoute.jsx';

const AppRoutes = ({ user }) => {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route element={<PrivateRoute user={user} />}>
        <Route path="/" element={<DashboardLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="leads" element={<LeadsPage />} />
          <Route path="leads/new" element={<AddLeadPage />} />
          <Route path="leads/:id" element={<LeadDetailsPage />} />
          <Route path="tasks" element={<TasksPage />} />
          <Route path="team" element={<TeamPerformancePage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route element={<AdminRoute user={user} />}>
            <Route path="users" element={<UsersPage />} />
            <Route path="users/new" element={<UserFormPage />} />
            <Route path="users/:id/edit" element={<UserFormPage />} />
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to={user ? '/' : '/login'} replace />} />
    </Routes>
  );
};

export default AppRoutes;
