import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import DashboardLayout from "./Component/Layout/DashboardLayout";

import Dashboard from "./pages/Dashboard/Dashboard";
import Leads from "./pages/Leads/Leads";
import AccandFund from "./pages/AccandFund/AccandFund";
import Brokerage from "./pages/Brokerage/Brokerage";
import Calling from "./pages/Calling/Calling";
import Configuration from "./pages/Configuration/Configuration";
import Targets from "./pages/Targets/Targets";
import LeadUpload from "./pages/LeadUpload/LeadUpload";
import Reports from "./pages/Reports/Reports";
import Work from "./pages/Reports/Work";
import EmployeeLeads from "./pages/Reports/EmployeeLeads";
import LeadSource from "./pages/Reports/LeadSource";
import AllLeads from "./pages/Reports/AllLeads";    
import NoticeBoard from "./pages/NoticeBoard/NoticeBoard";
import Compose from "./pages/InternalMailing/Compose";
import Inbox from "./pages/InternalMailing/Inbox";
import SentMail from "./pages/InternalMailing/SentMail";
import Groups from "./pages/InternalMailing/Groups";
import Folder from "./pages/InternalMailing/Folder";
import Chatting from "./pages/Chatting/Chatting";
import ChangeUser from "./pages/Profile/ChangeUser";
import ChangePassword from "./pages/Profile/ChangePassword";
import Login from "./pages/Login/Login";

const ProtectedRoute = ({ element, allowedRoles }) => {
  const userStr = sessionStorage.getItem('user');
  if (!userStr) return <Navigate to="/login" replace />;
  const user = JSON.parse(userStr);
  let rawRole = (user.role || '').toLowerCase();
  const isAdmin = rawRole === 'admin' || rawRole === 'administrator';
  const role = isAdmin ? 'admin' : 'employee';
  
  if (!allowedRoles.includes(role)) {
    return <Navigate to="/" replace />;
  }
  return element;
};

const RootRedirect = () => {
  return <Navigate to={sessionStorage.getItem('token') ? '/dashboard' : '/login'} replace />;
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<RootRedirect />} />
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/leads" element={<Leads />} />
          
          <Route path="/accandfund" element={<ProtectedRoute allowedRoles={['admin']} element={<AccandFund />} />} />
          <Route path="/brokerage" element={<ProtectedRoute allowedRoles={['admin']} element={<Brokerage />} />} />
          <Route path="/calling" element={<ProtectedRoute allowedRoles={['admin']} element={<Calling />} />} />
          <Route path="/configuration" element={<ProtectedRoute allowedRoles={['admin']} element={<Configuration />} />} />
          <Route path="/targets" element={<ProtectedRoute allowedRoles={['admin']} element={<Targets />} />} />
          <Route path="/lead-upload" element={<ProtectedRoute allowedRoles={['admin']} element={<LeadUpload />} />} />
          
          <Route path="/reports" element={<ProtectedRoute allowedRoles={['admin']} element={<Reports />} />} />
          <Route path="/reports/work" element={<ProtectedRoute allowedRoles={['admin']} element={<Work />} />} />
          <Route path="/reports/employee-leads" element={<ProtectedRoute allowedRoles={['admin']} element={<EmployeeLeads />} />} />
          <Route path="/reports/lead-source" element={<ProtectedRoute allowedRoles={['admin']} element={<LeadSource />} />} />
          <Route path="/reports/all-leads" element={<ProtectedRoute allowedRoles={['admin']} element={<AllLeads />} />} />
          <Route path="/noticeboard" element={<ProtectedRoute allowedRoles={['admin', 'employee']} element={<NoticeBoard />} />} />
          
          <Route path="/chatting" element={<ProtectedRoute allowedRoles={['admin', 'employee']} element={<Chatting />} />} />
          <Route path="/internalmailing" element={<Navigate to="/internalmailing/compose" replace />} />
          <Route path="/internalmailing/compose" element={<ProtectedRoute allowedRoles={['admin']} element={<Compose />} />} />
          <Route path="/internalmailing/inbox" element={<ProtectedRoute allowedRoles={['admin']} element={<Inbox />} />} />
          <Route path="/internalmailing/sent" element={<ProtectedRoute allowedRoles={['admin']} element={<SentMail />} />} />
          <Route path="/internalmailing/groups" element={<ProtectedRoute allowedRoles={['admin']} element={<Groups />} />} />
          <Route path="/internalmailing/folder" element={<ProtectedRoute allowedRoles={['admin']} element={<Folder />} />} />
          
          <Route path="/profile/change-user" element={<ChangeUser />} />
          <Route path="/profile/change-password" element={<ChangePassword />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}