import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from '../shared/Button';
import { Input } from '../shared/Input';
import { Card } from '../shared/Card';
import { OAuth } from '../shared/OAuth';

export default function Login() {
  const { login, isLoading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || err.response?.data?.message || 'Erro ao fazer login');
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f5f5f7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif' }}>
      <Card padding="lg" className="w-full max-w-md">
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ width: 48, height: 48, margin: '0 auto 16px', background: '#000', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ color: '#FFF', fontSize: 24 }}>🚕</span>
          </div>
          <h1 style={{ fontSize: 28, fontWeight: 700, color: '#000', margin: 0, marginBottom: 8 }}>
            Ubber Admin
          </h1>
          <p style={{ color: '#666', fontSize: 15, margin: 0 }}>
            Faça login para acessar o painel administrativo
          </p>
        </div>

        {error && (
          <div style={{ background: '#fdecea', color: '#c0392b', padding: 12, borderRadius: 8, marginBottom: 20, fontSize: 14, fontWeight: 500 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Input
            label="E-mail"
            type="email"
            icon="✉️"
            value={email}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
            required
          />
          <Input
            label="Senha"
            type="password"
            icon="🔒"
            value={password}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
            required
          />

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 4 }}>
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded text-[#0286FF] focus:ring-[#0286FF] bg-neutral-100 border-neutral-300"
            />
            <label style={{ fontSize: 14, color: '#333', cursor: 'pointer', margin: 0 }}>
              Lembrar-me
            </label>
          </div>

          <div style={{ textAlign: 'right', marginTop: -4 }}>
            <button
              type="button"
              onClick={() => {}}
              style={{ background: 'none', border: 'none', color: '#0286FF', fontSize: 14, fontWeight: 500, cursor: 'pointer', padding: 0 }}
            >
              Esqueceu a senha?
            </button>
          </div>

          <Button type="submit" variant="primary" disabled={isLoading} style={{ marginTop: 8 }}>
            {isLoading ? 'Entrando...' : 'Entrar'}
          </Button>

          <div style={{ marginTop: 28, textAlign: 'center', color: '#666', fontSize: 14 }}>
            Demonstração: use qualquer e-mail e senha cadastrados no backend
          </div>

          <div className="flex flex-row justify-center items-center mt-6 gap-x-3">
            <div className="flex-1 h-[1px] bg-gray-200" />
            <span className="text-sm font-medium text-gray-500">Ou continuar com</span>
            <div className="flex-1 h-[1px] bg-gray-200" />
          </div>

          <OAuth onGoogleSignIn={() => {}} />
        </form>
      </Card>
    </div>
  );
}
