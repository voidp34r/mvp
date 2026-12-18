'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiRequest, setSessionToken } from '@/lib/api';
import { Mail, Lock, AlertCircle } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const result = await apiRequest('/auth/login', {
        method: 'POST',
        body: { email, password },
      });
      if (result.accessToken) {
        setSessionToken(result.accessToken);
        router.push('/');
      } else {
        setError('Resposta inválida do servidor');
      }
    } catch (err: any) {
      setError(err.message || 'Erro ao fazer login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-full w-full items-center justify-center bg-[#f5f5f7] dark:bg-[#000000]">
      <div className="w-full max-w-md p-8 bg-white dark:bg-[#1c1c1e] rounded-xl border border-[#d2d2d7] dark:border-[#38383a] shadow-lg">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-[#0a84ff] rounded-lg flex items-center justify-center mx-auto mb-4">
            <Mail className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-[#1d1d1f] dark:text-[#f5f5f7]">Entrar</h1>
          <p className="text-[#86868b] dark:text-[#86868b] mt-2">
            Bem-vindo de volta ao Command Center
          </p>
        </div>

        {error && (
          <div className="mb-6 p-3 rounded-lg bg-[#ffeded] dark:bg-[#2d0a0a] border border-[#ff9f9a] dark:border-[#ff3b30] text-[#d70015] dark:text-[#ff6b6b] text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#1d1d1f] dark:text-[#f5f5f7] mb-1">
              E-mail
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3 top-2.5 text-[#86868b]" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
                className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-[#d2d2d7] dark:border-[#38383a] bg-white dark:bg-[#38383a] text-[#1d1d1f] dark:text-[#f5f5f7] focus:outline-none focus:ring-1 focus:ring-[#0a84ff]"
                required
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-[#1d1d1f] dark:text-[#f5f5f7] mb-1">
              Senha
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3 top-2.5 text-[#86868b]" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-[#d2d2d7] dark:border-[#38383a] bg-white dark:bg-[#38383a] text-[#1d1d1f] dark:text-[#f5f5f7] focus:outline-none focus:ring-1 focus:ring-[#0a84ff]"
                required
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg bg-[#0a84ff] hover:bg-[#0066cc] disabled:bg-[#0a84ff80] text-white font-medium transition-colors"
          >
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-[#86868b] dark:text-[#86868b]">
            Não tem uma conta?{' '}
            <a href="/register" className="text-[#0a84ff] hover:underline">
              Cadastre-se
            </a>
          </p>
          <p className="text-sm text-[#86868b] dark:text-[#86868b] mt-2">
            <a href="/forgot-password" className="text-[#0a84ff] hover:underline">
              Esqueceu a senha?
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
