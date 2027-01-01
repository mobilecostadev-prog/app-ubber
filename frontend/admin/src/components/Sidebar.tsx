import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const menuItems = [
  { path: '/dashboard', label: 'Dashboard', icon: '📊' },
  { path: '/usuarios', label: 'Usuários', icon: '👥' },
  { path: '/motoristas', label: 'Motoristas', icon: '🚕' },
  { path: '/corridas', label: 'Corridas', icon: '🚗' },
  { path: '/pagamentos', label: 'Pagamentos', icon: '💳' },
];

export default function Sidebar() {
  const location = useLocation();
  const { user, logout } = useAuth();

  return (
    <aside style={{
      width: '260px',
      height: '100vh',
      background: '#1f2937',
      color: '#fff',
      display: 'flex',
      flexDirection: 'column',
      position: 'fixed',
      left: 0,
      top: 0,
    }}>
      <div style={{ padding: 24, borderBottom: '1px solid #374151' }}>
        <div style={{ fontSize: 20, fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          ⚙️ Ubber Admin
        </div>
        <div style={{ fontSize: 12, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '1px' }}>
          Painel Administrativo
        </div>
      </div>

      <nav style={{ padding: 16, flex: 1, overflowY: 'auto' }}>
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: 12,
                borderRadius: 8,
                color: isActive ? '#fff' : '#d1d5db',
                textDecoration: 'none',
                fontWeight: isActive ? '600' : '400',
                background: isActive ? '#374151' : 'transparent',
                marginBottom: 6,
              }}
            >
              <span style={{ fontSize: 20 }}>{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div style={{ padding: 24, borderTop: '1px solid #374151' }}>
        <div style={{ padding: 12, background: '#374151', borderRadius: 8, marginBottom: 16 }}>
          <div style={{ fontSize: 12, color: '#9ca3af', textTransform: 'uppercase' }}>{user?.role}</div>
          <div style={{ fontSize: 14, fontWeight: '600', color: '#fff' }}>{user?.name}</div>
          <div style={{ fontSize: 12, color: '#9ca3af', marginTop: 4 }}>{user?.email}</div>
        </div>
        <button
          onClick={logout}
          style={{
            width: '100%',
            padding: 10,
            background: 'transparent',
            color: '#fca5a5',
            border: '1px solid #fca5a5',
            borderRadius: 6,
            cursor: 'pointer',
            fontSize: 14,
            fontWeight: '500',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = '#450a0a'; e.currentTarget.style.color = '#fff'; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#fca5a5'; }}
        >
          Sair
        </button>
      </div>
    </aside>
  );
}