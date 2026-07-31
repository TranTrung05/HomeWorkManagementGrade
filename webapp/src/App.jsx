import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import Dashboard from './pages/Dashboard';
import ScoreEntry from './pages/ScoreEntry';
import ClassificationResult from './pages/ClassificationResult';
import ScoreDetail from './pages/ScoreDetail';
import ScoreEdit from './pages/ScoreEdit';
import ChangePassword from './pages/ChangePassword';
import AuditLog from './pages/AuditLog';
import Profile from './pages/Profile';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/score-entry"
            element={
              <ProtectedRoute>
                <ScoreEntry />
              </ProtectedRoute>
            }
          />
          <Route
            path="/classification"
            element={
              <ProtectedRoute>
                <ClassificationResult />
              </ProtectedRoute>
            }
          />
          <Route
            path="/score-detail/:id"
            element={
              <ProtectedRoute>
                <ScoreDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="/score-edit/:id"
            element={
              <ProtectedRoute>
                <ScoreEdit />
              </ProtectedRoute>
            }
          />
          <Route
            path="/change-password"
            element={
              <ProtectedRoute>
                <ChangePassword />
              </ProtectedRoute>
            }
          />
          <Route
            path="/audit-log"
            element={
              <ProtectedRoute>
                <AuditLog />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}