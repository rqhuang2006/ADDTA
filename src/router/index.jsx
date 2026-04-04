import { createBrowserRouter, Navigate } from 'react-router-dom';
import MainLayout from '../components/layout/MainLayout';
import ClosedLoopDemo from '../pages/ClosedLoopDemo';

// 懒加载页面组件
import { lazy } from 'react';

const Dashboard = lazy(() => import('../pages/Dashboard'));
const RiskMonitor = lazy(() => import('../pages/RiskMonitor'));
const Logs = lazy(() => import('../pages/Logs'));
const TrustManager = lazy(() => import('../pages/TrustManager'));
const SampleLibrary = lazy(() => import('../pages/SampleLibrary'));
const KeywordsManager = lazy(() => import('../pages/KeywordsManager'));
const AgentsStatus = lazy(() => import('../pages/AgentsStatus'));
const Settings = lazy(() => import('../pages/Settings'));

export const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <Navigate to="/dashboard" replace />,
      },
      {
        path: 'dashboard',
        element: <Dashboard />,
      },
      {
        path: 'risk-monitor',
        element: <RiskMonitor />,
      },
      {
        path: 'logs',
        element: <Logs />,
      },
      {
        path: 'trust',
        element: <TrustManager />,
      },
      {
        path: 'samples',
        element: <SampleLibrary />,
      },
      {
        path: 'keywords',
        element: <KeywordsManager />,
      },
      {
        path: 'agents',
        element: <AgentsStatus />,
      },
      {
        path: 'settings',
        element: <Settings />,
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/dashboard" replace />,
  },
  {
    path: 'demo',
    element: <ClosedLoopDemo />,
  },
]);

