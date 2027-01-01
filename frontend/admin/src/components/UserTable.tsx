import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../services/api';
import { Badge } from '../shared/Badge';
import { Button } from '../shared/Button';
import { Loading } from '../shared/Loading';

interface UserRow {
  id: string;
  email: string;
  name: string;
  phone?: string | null;
  role: string;
  createdAt: string;
}

export default function UserTable() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const { token, logout } = useAuth();

  useEffect(() => {
    apiRequest<any>('/users', { method: 'GET', token })
      .then((res: any) => setUsers(res?.data || []))
      .catch((err: any) => {
        if (err.response?.status === 401 || err.response?.status === 403) {
          logout();
        }
        setUsers([]);
      })
      .finally(() => setLoading(false));
  }, [token, logout]);

  if (loading) return <Loading message="Carregando usuários..." />;

  const roleBadge = (role: string) => {
    return <Badge variant="default">{role}</Badge>;
  };

  return (
    <div style={{ background: '#fff', borderRadius: 12, border: '1px solid #e5e7eb', overflow: 'hidden' }}>
      <div style={{ padding: 20, borderBottom: '1px solid #e5e7eb', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ fontSize: 18, fontWeight: 'bold', color: '#111827' }}>Usuários</h2>
        <Button variant="primary">+ Novo usuário</Button>
      </div>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f9fafb', borderBottom: '1px solid #e5e7eb' }}>
              <th style={{ padding: 12, textAlign: 'left', fontSize: 12, fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>Nome</th>
              <th style={{ padding: 12, textAlign: 'left', fontSize: 12, fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>E-mail</th>
              <th style={{ padding: 12, textAlign: 'left', fontSize: 12, fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>Telefone</th>
              <th style={{ padding: 12, textAlign: 'left', fontSize: 12, fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>Tipo</th>
              <th style={{ padding: 12, textAlign: 'left', fontSize: 12, fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>Cadastro</th>
              <th style={{ padding: 12, textAlign: 'left', fontSize: 12, fontWeight: '600', color: '#6b7280', textTransform: 'uppercase' }}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                <td style={{ padding: 12, fontSize: 14, color: '#111827' }}>{user.name}</td>
                <td style={{ padding: 12, fontSize: 14, color: '#111827' }}>{user.email}</td>
                <td style={{ padding: 12, fontSize: 14, color: '#6b7280' }}>{user.phone || '—'}</td>
                <td style={{ padding: 12 }}>{roleBadge(user.role)}</td>
                <td style={{ padding: 12, fontSize: 14, color: '#6b7280' }}>{new Date(user.createdAt).toLocaleDateString('pt-BR')}</td>
                <td style={{ padding: 12 }}>
                  <Button variant="secondary" style={{ marginRight: 6 }}>Editar</Button>
                  <Button variant="danger">Excluir</Button>
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan={6} style={{ padding: 32, textAlign: 'center', color: '#6b7280' }}>
                  Nenhum usuário encontrado
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
