import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import UserTable from './components/UserTable';
import DriverTable from './components/DriverTable';
import RideTable from './components/RideTable';
import PaymentTable from './components/PaymentTable';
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
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <AdminDashboard />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="usuarios" element={<UserTable />} />
        <Route path="motoristas" element={<DriverTable />} />
        <Route path="corridas" element={<RideTable />} />
        <Route path="pagamentos" element={<PaymentTable />} />
        <Route path="welcome" element={<Welcome />} />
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