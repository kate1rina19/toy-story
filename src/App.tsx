import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuth } from './lib/useAuth';
import { demoMode } from './lib/demo';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Scan from './pages/Scan';
import Setup from './pages/Setup';
import Play from './pages/Play';
import Account from './pages/Account';
import NotFound from './pages/NotFound';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <p className="p-6" role="status">Завантаження…</p>;
  if (!user && !demoMode) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <>{children}</>;
}

export default function App() {
  return <Routes>
    <Route path="/" element={<Landing />} />
    <Route path="/login" element={<Login />} />
    <Route path="/app" element={<ProtectedRoute><Scan /></ProtectedRoute>} />
    <Route path="/app/scan" element={<ProtectedRoute><Scan /></ProtectedRoute>} />
    <Route path="/app/setup" element={<ProtectedRoute><Setup /></ProtectedRoute>} />
    <Route path="/app/play" element={<ProtectedRoute><Play /></ProtectedRoute>} />
    <Route path="/account" element={<ProtectedRoute><Account /></ProtectedRoute>} />
    <Route path="*" element={<NotFound />} />
  </Routes>;
}
