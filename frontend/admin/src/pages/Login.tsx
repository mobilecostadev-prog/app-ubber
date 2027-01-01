import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../../../shared/src/Button';
import { Input } from '../../../shared/src/Input';
import { Card } from '../../../shared/src/Card';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      // Demonstração - em produção chamaria a API de auth
      const mockUser = {
        id: 'admin-1',
        email,
        name: 'Administrador',
        role: 'ADMIN',
      };
      login('mock-token-' + Date.now(), mockUser);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erro ao fazer login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f3f4f6' }}>
      <Card padding="lg">
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <h1 style={{ fontSize: 28, fontWeight: 'bold', color: '#111827', marginBottom: 8 }}>
            ⚙️ Ubber Admin
          </h1>
          <p style={{ color: '#6b7280' }}>Faça login para acessar o painel administrativo</p>
        </div>

        {error && (
          <div style={{ background: '#fee2e2', color: '#991b1b', padding: 12, borderRadius: 8, marginBottom: 20, fontSize: 14 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <Input label="E-mail" type="email" value={email} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)} required />
          <Input label="Senha" type="password" value={password} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)} required />

          <Button type="submit" variant="primary" disabled={loading}>
            Entrar
          </Button>

          <div style={{ marginTop: 24, textAlign: 'center', color: '#6b7280', fontSize: 14 }}>
            Demonstração: use qualquer e-mail e senha
          </div>
        </form>
      </Card>
    </div>
  );
}