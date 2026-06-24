import { Routes, Route } from 'react-router-dom';

import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import MyTasks from './pages/MyTasks.jsx';
import Board from './pages/Board.jsx';
import CollaborativeTasks from './pages/CollaborativeTasks.jsx';
import TaskDetail from './pages/TaskDetail.jsx';
import Activity from './pages/Activity.jsx';
import Settings from './pages/Settings.jsx';
import AcceptInvite from './pages/AcceptInvite.jsx';
import ProtectedRoute from './components/layout/ProtectedRoute.jsx';
import DashboardLayout from './components/layout/DashboardLayout.jsx';
import NotificationToast from './components/layout/NotificationToast.jsx';

// Wraps a page with auth protection + the sidebar dashboard layout
function Protected({ children }) {
  return (
    <ProtectedRoute>
      <DashboardLayout>{children}</DashboardLayout>
    </ProtectedRoute>
  );
}

function App() {
  return (
    <>
      <NotificationToast />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/invite/:token" element={<AcceptInvite />} />

        <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
        <Route path="/my-tasks" element={<Protected><MyTasks /></Protected>} />
        <Route path="/board" element={<Protected><Board /></Protected>} />
        <Route path="/collaborative-tasks" element={<Protected><CollaborativeTasks /></Protected>} />
        <Route path="/tasks/:id" element={<Protected><TaskDetail /></Protected>} />
        <Route path="/activity" element={<Protected><Activity /></Protected>} />
        <Route path="/settings" element={<Protected><Settings /></Protected>} />
      </Routes>
    </>
  );
}

export default App;
