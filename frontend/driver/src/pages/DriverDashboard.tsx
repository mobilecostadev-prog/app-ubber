import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';
import type { RideDTO } from '../shared/types';

export default function DriverDashboard() {
  const { user, token, logout, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [rides, setRides] = useState<RideDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      logout();
      navigate('/login');
      return;
    }

    const loadRides = async () => {
      try {
        setIsLoading(true);
        const res = await apiRequest<{ data: RideDTO[] }>('/rides', { method: 'GET', token });
        setRides(res.data || []);
      } catch (err: any) {
        if (err.response?.status === 401 || err.response?.status === 403) {
          logout();
          navigate('/login');
        } else {
          setError('Erro ao carregar corridas');
        }
      } finally {
        setIsLoading(false);
      }
    };

    loadRides();
  }, [token, logout, navigate]);

  const acceptRide = async (rideId: string) => {
    try {
      await apiRequest(`/rides/${rideId}`, {
        method: 'PATCH',
        token,
        body: { status: 'ACCEPTED', driverId: user?.id },
      });
      setRides(rides.map((r) => r.id === rideId ? { ...r, status: 'ACCEPTED', driverId: user?.id } : r));
    } catch {
      alert('Não foi possível aceitar a corrida');
    }
  };

  const setIsLoading = (v: boolean) => setLoading(v);

  if (loading) {
    return (
      <div style={{ display: 'flex', height: '100vh', background: '#f3f4f6', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        <div style={{ textAlign: 'center', color: '#6b7280' }}>
          <p>Carregando corridas...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ display: 'flex', height: '100vh', background: '#f3f4f6', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
        <div style={{ textAlign: 'center', color: '#ef4444' }}>
          <h2>{error}</h2>
          <button onClick={() => navigate('/login')} style={{ padding: '8px 16px', background: '#ef4444', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}>
            Fazer login novamente
          </button>
        </div>
      </div>
    );
  }

  const availableRides = rides.filter((r) => r.status === 'REQUESTED');

  return (
    <div style={{ display: 'flex', height: '100vh', background: '#f3f4f6', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      <aside style={{ width: '260px', background: '#1f2937', color: '#fff', padding: 24, display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 24 }}>
          🚕 Ubber Motorista
        </div>
        <div style={{ marginBottom: 32, paddingBottom: 16, borderBottom: '1px solid #374151' }}>
          <div style={{ fontSize: 12, color: '#9ca3af', textTransform: 'uppercase' }}>{user?.role}</div>
          <div style={{ fontSize: 14, fontWeight: '600', color: '#fff' }}>{user?.name}</div>
        </div>
        <button
          onClick={logout}
          style={{ width: '100%', padding: 10, background: 'transparent', color: '#fca5a5', border: '1px solid #fca5a5', borderRadius: 6, cursor: 'pointer', fontSize: 14 }}
        >
          Sair
        </button>
      </aside>

      <main style={{ flex: 1, padding: 24, overflowY: 'auto' }}>
        <header style={{ marginBottom: 24 }}>
          <h1 style={{ fontSize: 24, fontWeight: '700', color: '#111827', margin: 0 }}>Minhas Corridas</h1>
          <p style={{ color: '#6b7280', margin: 0 }}>Corridas disponíveis para aceitar</p>
        </header>

        <button onClick={refreshUser} style={{ marginBottom: 16, padding: '8px 16px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer' }}>
          Atualizar
        </button>

        {availableRides.length === 0 ? (
          <div style={{ textAlign: 'center', color: '#6b7280', padding: 40 }}>
            <p>Nenhuma corrida disponível no momento.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 12 }}>
            {availableRides.map((ride) => (
              <div
                key={ride.id}
                style={{ background: '#fff', borderRadius: 8, border: '1px solid #e5e7eb', padding: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
              >
                <div>
                  <div style={{ fontWeight: '600', color: '#111827' }}>{ride.origin} → {ride.destination}</div>
                  <div style={{ fontSize: 14, color: '#6b7280' }}>{ride.distanceKm?.toFixed(1)} km • R$ {ride.price?.toFixed(2)}</div>
                </div>
                <button
                  onClick={() => acceptRide(ride.id)}
                  style={{ padding: '8px 16px', background: '#10b981', color: '#fff', border: 'none', borderRadius: 6, cursor: 'pointer', fontWeight: '600' }}
                >
                  Aceitar
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
