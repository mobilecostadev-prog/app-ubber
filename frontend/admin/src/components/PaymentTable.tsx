import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';
import { Badge } from '../shared/Badge';
import { Loading } from '../shared/Loading';

interface PaymentRow {
  id: string;
  user: string;
  ride: string;
  amount: number;
  status: string;
  method: string;
  createdAt: string;
}

const badgeVariant = (status: string): 'default' | 'success' | 'warning' | 'danger' | 'info' => {
  switch (status) {
    case 'PAID': return 'success';
    case 'PENDING': return 'warning';
    case 'FAILED': return 'danger';
    case 'REFUNDED': return 'default';
    default: return 'default';
  }
};

const statusLabel = (status: string) => {
  switch (status) {
    case 'PAID': return 'Pago';
    case 'PENDING': return 'Pendente';
    case 'FAILED': return 'Falhou';
    case 'REFUNDED': return 'Estornado';
    default: return status;
  }
};

export default function PaymentTable() {
  const [payments, setPayments] = useState<PaymentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const { token, logout } = useAuth();

  useEffect(() => {
    apiRequest<any>('/payments', { method: 'GET', token })
      .then((res: any) => setPayments(res?.data || []))
      .catch((err: any) => {
        if (err.response?.status === 401 || err.response?.status === 403) {
          logout();
        }
        setPayments([]);
      })
      .finally(() => setLoading(false));
  }, [token, logout]);

  if (loading) return <Loading message="Carregando pagamentos..." />;

  const total = payments.reduce((acc, p) => (p.status === 'PAID' || p.status === 'COMPLETED') ? acc + p.amount : acc, 0);

  return (
    <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb', overflow: 'hidden' }}>
      <div style={{ padding: 20, borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ fontSize: 18, fontWeight: 'bold', color: '#111827' }}>Pagamentos</h2>
        <div style={{ fontSize: 14, fontWeight: 'bold', color: '#111827' }}>
          Total arrecadado: R$ {total.toFixed(2)}
        </div>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
              <th style={{ padding: 12, textAlign: 'left', fontSize: 12, fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>Usuário</th>
              <th style={{ padding: 12, textAlign: 'left', fontSize: 12, fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>Corrida</th>
              <th style={{ padding: 12, textAlign: 'left', fontSize: 12, fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>Valor</th>
              <th style={{ padding: 12, textAlign: 'left', fontSize: 12, fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>Método</th>
              <th style={{ padding: 12, textAlign: 'left', fontSize: 12, fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>Status</th>
              <th style={{ padding: 12, textAlign: 'left', fontSize: 12, fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>Data</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((payment) => (
              <tr key={payment.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                <td style={{ padding: 12, fontSize: 14, color: '#111827' }}>{payment.user}</td>
                <td style={{ padding: 12, fontSize: 14, color: '#6b7280' }}>{payment.ride}</td>
                <td style={{ padding: 12, fontSize: 14, fontWeight: '600', color: '#111827' }}>R$ {payment.amount.toFixed(2)}</td>
                <td style={{ padding: 12, fontSize: 14, color: '#6b7280' }}>{payment.method}</td>
                <td style={{ padding: 12 }}>
                  <Badge variant={badgeVariant(payment.status)}>
                    {statusLabel(payment.status)}
                  </Badge>
                </td>
                <td style={{ padding: 12, fontSize: 14, color: '#6b7280' }}>{new Date(payment.createdAt).toLocaleDateString('pt-BR')}</td>
              </tr>
            ))}
            {payments.length === 0 && (
              <tr>
                <td colSpan={6} style={{ padding: 32, textAlign: 'center', color: '#6b7280' }}>
                  Nenhum pagamento encontrado
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
