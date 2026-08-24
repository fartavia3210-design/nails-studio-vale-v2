import { createBrowserRouter, Navigate } from 'react-router';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ProtectedRoute, PublicRoute } from './components/ProtectedRoute';

import { Layout } from './Layout';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { HomePage } from '@/features/home/pages/HomePage';
import { CalendarPage } from '@/features/calendar/pages/CalendarPage';
import { AppointmentsPage } from '@/features/appointments/pages/AppointmentsPage';
import { ServicesPage } from '@/features/services/pages/ServicesPage';
import { SettingsPage } from '@/features/settings/pages/SettingsPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <ErrorBoundary>
          <Layout />
        </ErrorBoundary>
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <HomePage /> },
      { path: 'calendario', element: <CalendarPage /> },
      { path: 'citas', element: <AppointmentsPage /> },
      { path: 'servicios', element: <ServicesPage /> },
      { path: 'ajustes', element: <SettingsPage /> }
    ]
  },
  {
    path: '/login',
    element: (
      <PublicRoute>
        <ErrorBoundary>
          <LoginPage />
        </ErrorBoundary>
      </PublicRoute>
    )
  },
  {
    path: '*',
    element: <Navigate to="/" replace />
  }
]);