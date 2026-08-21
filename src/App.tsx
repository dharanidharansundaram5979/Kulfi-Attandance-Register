import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import AttendancePage from './pages/Attendance'
import AttendanceHistory from './pages/AttendanceHistory'
import StaffManagement from './pages/StaffManagement'
import FreeKulfiTracker from './pages/FreeKulfiTracker'
import { ToastProvider } from './components/Toast'

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="attendance" element={<AttendancePage />} />
            <Route path="history" element={<AttendanceHistory />} />
            <Route path="staff" element={<StaffManagement />} />
            <Route path="free-kulfi" element={<FreeKulfiTracker />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  )
}
