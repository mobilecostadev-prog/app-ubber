import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import StatCard from '../components/StatCard';

const statCards: { title: string; value: string; subtitle: string; icon: string; color: string }[] = [
  { title: 'Total de usuários', value: '1.240', subtitle: '+12% este mês', icon: '👥', color: '#3b82f6' },
  { title: 'Motoristas ativos', value: '86', subtitle: 'Disponíveis agora', icon: '🚕', color: '#10b981' },
  { title: 'Corridas hoje', value: '342', subtitle: 'Concluídas', icon: '🚗', color: '#f59e0b' },
  { title: 'Receita do mês', value: 'R$ 42.500', subtitle: 'Pagamentos confirmados', icon: '💳', color: '#8b5cf6' },
];

export default function AdminDashboard() {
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