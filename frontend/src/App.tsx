/**
 * Gerro 垂直切片路由
 * 只保留闭环所需页面：Landing(登录入口) / Dashboard(真实数据) / Tasks(选题) / TaskView(答题)
 */
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import Tasks from './pages/Tasks';
import TaskView from './pages/TaskView';
import LoginModal from './components/LoginModal';
import { AuthProvider } from './contexts/AuthContext';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/tasks/:taskId" element={<TaskView />} />
        </Routes>
        <LoginModal />
      </BrowserRouter>
    </AuthProvider>
  );
}