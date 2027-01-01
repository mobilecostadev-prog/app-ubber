import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import PassengerLogin from './pages/PassengerLogin';
import PassengerDashboard from './pages/PassengerDashboard';
import Welcome from './pages/Welcome';
import FindRide from './pages/FindRide';
import ConfirmRide from './pages/ConfirmRide';
import BookRide from './pages/BookRide';
import Profile from './pages/Profile';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

function AppContent() {
  return (
    <Routes>
      <Route path="/welcome" element={<Welcome />} />
      <Route path="/login" element={<PassengerLogin />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <PassengerDashboard />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<PassengerDashboard />} />
        <Route path="find-ride" element={<FindRide />} />
        <Route path="confirm-ride" element={<ConfirmRide />} />
        <Route path="book-ride" element={<BookRide />} />
        <Route path="profile" element={<Profile />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </AuthProvider>
  );
}
