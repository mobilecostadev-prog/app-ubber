import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';
import { Badge } from '../shared/Badge';
import { Loading } from '../shared/Loading';

interface RideRow {
  id: string;
  passenger: string;
  driver: string;
  origin: string;
  destination: string;
  status: string;
  value: number;
  createdAt: string;
}

const badgeVariant = (status: string): 'default' | 'success' | 'warning' | 'danger' | 'info' => {
  switch (status) {
    case 'REQUESTED': return 'info';
    case 'ACCEPTED': return 'warning';
    case 'IN_PROGRESS': return 'info';
    case 'COMPLETED': return 'success';
    case 'CANCELLED': return 'danger';
    default: return 'default';
  }
};

const statusLabel = (status: string) => {
  switch (status) {
    case 'REQUESTED': return 'Solicitada';
    case 'ACCEPTED': return 'Aceita';
    case 'IN_PROGRESS': return 'Em andamento';
    case 'COMPLETED': return 'Concluída';
    case 'CANCELLED': return 'Cancelada';
    default: return status;
  }
};

export default function RideTable() {
  const [rides, setRides] = useState<RideRow[]>([]);
  const [loading, setLoading] = useState(true);
  const { token, logout } = useAuth();

  useEffect(() => {
    apiRequest<any>('/rides', { method: 'GET', token })
      .then((res: any) => setRides(res?.data || []))
      .catch((err: any) => {
        if (err.response?.status === 401 || err.response?.status === 403) {
          logout();
        }
        setRides([]);
      })
      .finally(() => setLoading(false));
  }, [token, logout]);

  const updateStatus = async (id: string, newStatus: string) => {
    try {
      await apiRequest(`/rides/${id}/status`, { method: 'PATCH', token, body: { status: newStatus } });
      setRides(rides.map((r) => r.id === id ? { ...r, status: newStatus } : r));
    } catch {
      alert('Não foi possível atualizar o status da corrida');
    }
  };

  if (loading) return <Loading message="Carregando corridas..." />;

  return (
    <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb', overflow: 'hidden' }}>
      <div style={{ padding: 20, borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ fontSize: 18, fontWeight: 'bold', color: '#111827' }}>Corridas</h2>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
              <th style={{ padding: 12, textAlign: 'left', fontSize: 12, fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>Passageiro</th>
              <th style={{ padding: 12, textAlign: 'left', fontSize: 12, fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>Motorista</th>
              <th style={{ padding: 12, textAlign: 'left', fontSize: 12, fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>Origem</th>
              <th style={{ padding: 12, textAlign: 'left', fontSize: 12, fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>Destino</th>
              <th style={{ padding: 12, textAlign: 'left', fontSize: 12, fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>Valor</th>
              <th style={{ padding: 12, textAlign: 'left', fontSize: 12, fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>Status</th>
              <th style={{ padding: 12, textAlign: 'left', fontSize: 12, fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {rides.map((ride) => (
              <tr key={ride.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                <td style={{ padding: 12, fontSize: 14, color: '#111827' }}>{ride.passenger}</td>
                <td style={{ padding: 12, fontSize: 14, color: '#111827' }}>{ride.driver}</td>
                <td style={{ padding: 12, fontSize: 14, color: '#6b7280' }}>{ride.origin}</td>
                <td style={{ padding: 12, fontSize: 14, color: '#6b7280' }}>{ride.destination}</td>
                <td style={{ padding: 12, fontSize: 14, fontWeight: '600', color: '#111827' }}>R$ {ride.value.toFixed(2)}</td>
                <td style={{ padding: 12 }}>
                  <Badge variant={badgeVariant(ride.status)}>
                    {statusLabel(ride.status)}
                  </Badge>
                </td>
                <td style={{ padding: 12 }}>
                  <select
                    defaultValue={ride.status}
                    onChange={(e: React.ChangeEvent<HTMLSelectElement>) => updateStatus(ride.id, e.target.value)}
                    style={{ padding: '4px 8px', fontSize: 13, borderRadius: 6, border: '1px solid #e5e7eb', background: '#fff' }}
                  >
                    <option value="REQUESTED">Solicitada</option>
                    <option value="ACCEPTED">Aceita</option>
                    <option value="IN_PROGRESS">Em andamento</option>
                    <option value="COMPLETED">Concluída</option>
                    <option value="CANCELLED">Cancelada</option>
                  </select>
                </td>
              </tr>
            ))}
            {rides.length === 0 && (
              <tr>
                <td colSpan={7} style={{ padding: 32, textAlign: 'center', color: '#6b7280' }}>
                  Nenhuma corrida encontrada
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
