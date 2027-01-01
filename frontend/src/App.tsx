import { Routes, Route, NavLink } from 'react-router-dom';
import PassengerDashboard from './pages/PassengerDashboard';
import DriverDashboard from './pages/DriverDashboard';
import AdminDashboard from './pages/AdminDashboard';

export default function App() {
  return (
    <>
      <nav style={{ padding: 16, background: '#f3f4f6', borderBottom: '1px solid #e5e7eb' }}>
        <NavLink to="/passenger" end className={({ isActive }) => (isActive ? 'font-bold' : '')}>
          Passageiro
        </NavLink>
        <NavLink to="/driver" className={({ isActive }) => (isActive ? 'font-bold' : '')} style={{ marginLeft: 24 }}>
          Motorista
        </NavLink>
        <NavLink to="/admin" className={({ isActive }) => (isActive ? 'font-bold' : '')} style={{ marginLeft: 24 }}>
          Administrador
        </NavLink>
      </nav>
      <main style={{ padding: 24 }}>
        <Routes>
          <Route path="/passenger" element={<PassengerDashboard />} />
          <Route path="/driver" element={<DriverDashboard />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/" element={<PassengerDashboard />} />
        </Routes>
      </main>
    </>
  );
}