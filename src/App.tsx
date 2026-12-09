import { Route, Routes } from 'react-router-dom'
import { AppLayout } from './layouts/AppLayout'
import { ProtectedRoute } from './components/ProtectedRoute'
import Login from './pages/Login'
import AdminLogin from './pages/AdminLogin'
import InstructorDashboard from './pages/InstructorDashboard'
import ReportDamage from './pages/ReportDamage'
import MyReports from './pages/MyReports'
import ReportDetails from './pages/ReportDetails'
import AdminDashboard from './pages/AdminDashboard'
import Analytics from './pages/Analytics'
import Equipment from './pages/Equipment'
import Notifications from './pages/Notifications'
import Announcements from './pages/Announcements'
import KnowledgeBase from './pages/KnowledgeBase'
import Profile from './pages/Profile'
import HelpSupport from './pages/HelpSupport'
import AdminReports from './pages/admin/AdminReports'
import AdminLocations from './pages/admin/AdminLocations'
import AdminStaff from './pages/admin/AdminStaff'
import AdminUsers from './pages/admin/AdminUsers'
import AdminAnnouncements from './pages/admin/AdminAnnouncements'
import AdminAuditLogs from './pages/admin/AdminAuditLogs'
import MaintenanceDashboard from './pages/MaintenanceDashboard'
import MaintenanceTasks from './pages/MaintenanceTasks'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/admin/login" element={<AdminLogin />} />

      {/* ------------------------- Instructor ------------------------- */}
      <Route element={<AppLayout variant="instructor" />}>
        <Route path="/dashboard" element={<InstructorDashboard />} />
        <Route path="/report-damage" element={<ReportDamage />} />
        <Route path="/my-reports" element={<MyReports />} />
        <Route path="/reports/:id" element={<ReportDetails />} />
        <Route path="/equipment" element={<Equipment />} />
        <Route path="/notifications" element={<Notifications />} />
        <Route path="/announcements" element={<Announcements />} />
        <Route path="/knowledge-base" element={<KnowledgeBase />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/help" element={<HelpSupport />} />
      </Route>

      {/* ---------------------- Maintenance Staff ---------------------- */}
      <Route element={<AppLayout variant="staff" />}>
        <Route path="/maintenance" element={<ProtectedRoute roles={['MAINTENANCE','ADMIN']}><MaintenanceDashboard /></ProtectedRoute>} />
        <Route path="/maintenance/tasks" element={<ProtectedRoute roles={['MAINTENANCE','ADMIN']}><MaintenanceTasks /></ProtectedRoute>} />
        <Route path="/maintenance/profile" element={<ProtectedRoute roles={['MAINTENANCE','ADMIN']}><Profile variant="staff" /></ProtectedRoute>} />
      </Route>

      {/* ---------------------------- Admin ---------------------------- */}
      <Route element={<AppLayout variant="admin" />}>
        <Route path="/admin" element={<ProtectedRoute roles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/analytics" element={<ProtectedRoute roles={['ADMIN']}><Analytics /></ProtectedRoute>} />
        <Route path="/admin/reports" element={<ProtectedRoute roles={['ADMIN']}><AdminReports /></ProtectedRoute>} />
        <Route path="/admin/equipment" element={<ProtectedRoute roles={['ADMIN']}><Equipment variant="admin" /></ProtectedRoute>} />
        <Route path="/admin/locations" element={<ProtectedRoute roles={['ADMIN']}><AdminLocations /></ProtectedRoute>} />
        <Route path="/admin/maintenance" element={<ProtectedRoute roles={['ADMIN']}><AdminStaff /></ProtectedRoute>} />
        {/* legacy sidebar path kept as an alias */}
        <Route path="/admin/staff" element={<ProtectedRoute roles={['ADMIN']}><AdminStaff /></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute roles={['ADMIN']}><AdminUsers /></ProtectedRoute>} />
        <Route path="/admin/announcements" element={<ProtectedRoute roles={['ADMIN']}><AdminAnnouncements /></ProtectedRoute>} />
        <Route path="/admin/profile" element={<ProtectedRoute roles={['ADMIN']}><Profile variant="admin" /></ProtectedRoute>} />
        <Route path="/admin/logs" element={<ProtectedRoute roles={['ADMIN']}><AdminAuditLogs /></ProtectedRoute>} />
        {/* legacy sidebar path kept as an alias */}
        <Route path="/admin/audit-logs" element={<ProtectedRoute roles={['ADMIN']}><AdminAuditLogs /></ProtectedRoute>} />
      </Route>

      <Route
        path="*"
        element={
          <div className="grid min-h-screen place-items-center bg-canvas px-6 text-center">
            <div>
              <p className="text-5xl font-extrabold text-slate-300">404</p>
              <p className="mt-3 text-sm text-slate-500">This page could not be found.</p>
            </div>
          </div>
        }
      />
    </Routes>
  )
}
