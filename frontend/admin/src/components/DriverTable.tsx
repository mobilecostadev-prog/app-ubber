import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';
import { Badge } from '../shared/Badge';
import { Button } from '../shared/Button';
import { Loading } from '../shared/Loading';

interface DriverRow {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  status: string;
  vehicle?: string | null;
  plate?: string | null;
  rating?: number | null;
  createdAt: string;
}

const badgeVariant = (status: string): 'default' | 'success' | 'warning' | 'danger' | 'info' => {
  switch (status) {
    case 'ONLINE': return 'success';
    case 'OFFLINE': return 'default';
    case 'BUSY': return 'warning';
    default: return 'default';
  }
};

const statusLabel = (status: string) => {
  switch (status) {
    case 'ONLINE': return 'Online';
    case 'OFFLINE': return 'Offline';
    case 'BUSY': return 'Ocupado';
    default: return status;
  }
};

export default function DriverTable() {
  const [drivers, setDrivers] = useState<DriverRow[]>([]);
  const [loading, setLoading] = useState(true);
  const { token, logout } = useAuth();

  useEffect(() => {
    apiRequest<any>('/drivers', { method: 'GET', token })
      .then((res: any) => setDrivers(res?.data || []))
      .catch((err: any) => {
        if (err.response?.status === 401 || err.response?.status === 403) {
          logout();
        }
        setDrivers([]);
      })
      .finally(() => setLoading(false));
  }, [token, logout]);

  const toggleDriver = async (id: string, currentStatus: string) => {
    const newStatus = currentStatus === 'ONLINE' ? 'OFFLINE' : 'ONLINE';
    try {
      await apiRequest(`/drivers/${id}/toggle-online`, { method: 'PATCH', token });
      setDrivers(drivers.map((d) => d.id === id ? { ...d, status: newStatus } : d));
    } catch {
      alert('Não foi possível alterar o status do motorista');
    }
  };

  if (loading) return <Loading message="Carregando motoristas..." />;

  return (
    <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb', overflow: 'hidden' }}>
      <div style={{ padding: 20, borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ fontSize: 18, fontWeight: 'bold', color: '#111827' }}>Motoristas</h2>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
              <th style={{ padding: 12, textAlign: 'left', fontSize: 12, fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>Nome</th>
              <th style={{ padding: 12, textAlign: 'left', fontSize: 12, fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>E-mail</th>
              <th style={{ padding: 12, textAlign: 'left', fontSize: 12, fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>Veículo</th>
              <th style={{ padding: 12, textAlign: 'left', fontSize: 12, fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>Placa</th>
              <th style={{ padding: 12, textAlign: 'left', fontSize: 12, fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>Avaliação</th>
              <th style={{ padding: 12, textAlign: 'left', fontSize: 12, fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>Status</th>
              <th style={{ padding: 12, textAlign: 'left', fontSize: 12, fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {drivers.map((driver) => (
              <tr key={driver.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                <td style={{ padding: 12, fontSize: 14, color: '#111827' }}>{driver.name}</td>
                <td style={{ padding: 12, fontSize: 14, color: '#111827' }}>{driver.email}</td>
                <td style={{ padding: 12, fontSize: 14, color: '#6b7280' }}>{driver.vehicle || '—'}</td>
                <td style={{ padding: 12, fontSize: 14, color: '#6b7280' }}>{driver.plate || '—'}</td>
                <td style={{ padding: 12, fontSize: 14, color: '#6b7280' }}>
                  {driver.rating ? driver.rating.toFixed(1) : '—'}
                </td>
                <td style={{ padding: 12 }}>
                  <Badge variant={badgeVariant(driver.status)}>
                    {statusLabel(driver.status)}
                  </Badge>
                </td>
                <td style={{ padding: 12 }}>
                  <Button variant="secondary" onClick={() => toggleDriver(driver.id, driver.status)}>
                    {driver.status === 'ONLINE' ? 'Desligar' : 'Ligar'}
                  </Button>
                </td>
              </tr>
            ))}
            {drivers.length === 0 && (
              <tr>
                <td colSpan={7} style={{ padding: 32, textAlign: 'center', color: '#6b7280' }}>
                  Nenhum motorista encontrado
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
