import { useEffect, useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import StatCard from '../components/StatCard';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

interface DashboardStats {
  totalUsers: number;
  activeDrivers: number;
  ridesToday: number;
  monthlyRevenue: number;
}

export default function AdminDashboard() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      if (!token) {
        logout();
        navigate('/login');
        return;
      }

      try {
        const [usersRes, driversRes, ridesRes, paymentsRes] = await Promise.all([
          api.get('/users', { headers: { Authorization: `Bearer ${token}` } }),
          api.get('/drivers', { headers: { Authorization: `Bearer ${token}` } }),
          api.get('/rides', { headers: { Authorization: `Bearer ${token}` } }),
          api.get('/payments', { headers: { Authorization: `Bearer ${token}` } }),
        ]);

        const users = usersRes.data || [];
        const drivers = driversRes.data || [];
        const rides = ridesRes.data || [];
        const payments = paymentsRes.data || [];

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const ridesToday = rides.filter((r: any) => {
          const d = new Date(r.createdAt);
          d.setHours(0, 0, 0, 0);
          return d.getTime() === today.getTime();
        }).length;

        const monthlyRevenue = payments
          .filter((p: any) => p.status === 'PAID' || p.status === 'COMPLETED')
          .reduce((acc: number, p: any) => acc + (p.amount || p.price || 0), 0);

        setStats({
          totalUsers: users.length,
          activeDrivers: drivers.filter((d: any) => d.isOnline || d.status === 'ONLINE').length,
          ridesToday,
          monthlyRevenue,
        });
      } catch (err: any) {
        if (err.response?.status === 401 || err.response?.status === 403) {
          logout();
          navigate('/login');
        } else {
          setError('Erro ao carregar dados do dashboard');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [token, logout, navigate]);

  if (loading) {
    return (
      <div style={{ display: 'flex', height: '100vh', background: '#f3f4f6', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        <Sidebar />
        <main style={{ flex: 1, marginLeft: '260px', padding: 60, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ textAlign: 'center', color: '#6b7280' }}>
            <div style={{ width: 40, height: 40, border: '3px solid #e5e7eb', borderTop: '3px solid #3b82f6', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 16px' }}></div>
            <p>Carregando dashboard...</p>
            <style>{`
              @keyframes spin { to { transform: rotate(360deg); } }
            `}</style>
          </div>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ display: 'flex', height: '100vh', background: '#f3f4f6', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        <Sidebar />
        <main style={{ flex: 1, marginLeft: '260px', padding: 60, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ textAlign: 'center', color: '#ef4444' }}>
            <h2 style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 8 }}>{error}</h2>
            <button onClick={() => navigate('/login')} style={{ padding: '8px 16px', background: '#ef4444', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}>
              Fazer login novamente
            </button>
          </div>
        </main>
      </div>
    );
  }

  if (!stats) {
    return null;
  }

  const statCards = [
    { title: 'Total de usuários', value: stats.totalUsers.toLocaleString('pt-BR'), subtitle: 'Passageiros e motoristas cadastrados', icon: '👥', color: '#3b82f6' },
    { title: 'Motoristas ativos', value: stats.activeDrivers.toLocaleString('pt-BR'), subtitle: 'Disponíveis agora', icon: '🚕', color: '#10b981' },
    { title: 'Corridas hoje', value: stats.ridesToday.toLocaleString('pt-BR'), subtitle: 'Solicitadas hoje', icon: '🚗', color: '#f59e0b' },
    { title: 'Receita do mês', value: `R$ ${stats.monthlyRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, subtitle: 'Pagamentos confirmados', icon: '💳', color: '#8b5cf6' },
  ];

  return (
    <div style={{ display: 'flex', height: '100vh', background: '#f3f4f6', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      <Sidebar />

      <main style={{ flex: 1, marginLeft: '260px', padding: 24, overflowY: 'auto' }}>
        <header style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <span style={{ fontSize: 24 }}>📊</span>
            <h1 style={{ fontSize: 24, fontWeight: '700', color: '#111827', margin: 0 }}>Dashboard</h1>
          </div>
          <p style={{ color: '#6b7280', margin: 0 }}>Visão geral da operação</p>
        </header>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 24 }}>
          {statCards.map((card) => (
            <StatCard key={card.title} {...card} />
          ))}
        </div>

        <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb', minHeight: 400 }}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}