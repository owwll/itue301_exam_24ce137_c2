import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider } from '@/context/AuthContext';
import NavBar from '@/components/NavBar';
import ProtectedRoute from '@/components/ProtectedRoute';
import LoginPage from '@/pages/LoginPage';
import BookParcelPage from '@/pages/BookParcelPage';
import MyParcelsPage from '@/pages/MyParcelsPage';

const AgentPanel = lazy(() => import('@/pages/AgentPanel'));
const AdminPanel = lazy(() => import('@/pages/AdminPanel'));

function RouteLoadingFallback({ label }) {
  return (
    <div className="mx-auto flex max-w-5xl items-center justify-center px-4 py-16 text-sm font-medium text-[#253D32]">
      {label}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <div className="min-h-screen bg-[#F7F7F2] text-[#1A241F]">
          <NavBar />
          <Routes>
            <Route path="/" element={<LoginPage />} />
            <Route
              path="/book"
              element={
                <ProtectedRoute requiredRole="customer">
                  <BookParcelPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-parcels"
              element={
                <ProtectedRoute requiredRole="customer">
                  <MyParcelsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/agent"
              element={
                <ProtectedRoute requiredRole="agent">
                  <Suspense fallback={<RouteLoadingFallback label="Loading agent tools…" />}>
                    <AgentPanel />
                  </Suspense>
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute requiredRole="admin">
                  <Suspense fallback={<RouteLoadingFallback label="Loading admin console…" />}>
                    <AdminPanel />
                  </Suspense>
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
        <Toaster position="top-right" richColors />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
