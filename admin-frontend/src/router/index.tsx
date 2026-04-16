import { createBrowserRouter, Navigate } from 'react-router-dom';
import BasicLayout from '../layout/BasicLayout';
import QAEntry from '../pages/QAEntry';
import ChatLogs from '../pages/ChatLogs';

const router = createBrowserRouter([
  {
    path: '/',
    element: <BasicLayout />,
    children: [
      {
        // 当访问根路径 '/' 时，自动重定向到 '/qa' 页面
        index: true,
        element: <Navigate to="/qa" replace />,
      },
      {
        path: 'qa',
        element: <QAEntry />,
      },
      {
        path: 'logs',
        element: <ChatLogs />,
      },
    ],
  },
]);

export default router;
