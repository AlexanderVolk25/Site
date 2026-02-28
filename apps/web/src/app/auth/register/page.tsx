'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

export default function RegisterPage() {
  const [form, setForm] = useState({ email: '', username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/register', form);
      localStorage.setItem('token', res.data.token);
      router.push('/cabinet');
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Ошибка регистрации');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="mc-panel p-8 w-full max-w-md">
        <h1 className="font-minecraft text-xl text-mc-green text-center mb-6">📝 Регистрация</h1>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Email</label>
            <input type="email" className="mc-input" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Никнейм (3-20 символов)</label>
            <input type="text" className="mc-input" minLength={3} maxLength={20} value={form.username} onChange={e => setForm({...form, username: e.target.value})} required />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Пароль (мин. 6 символов)</label>
            <input type="password" className="mc-input" minLength={6} value={form.password} onChange={e => setForm({...form, password: e.target.value})} required />
          </div>
          {error && <div className="text-red-400 text-sm">{error}</div>}
          <button type="submit" disabled={loading} className="minecraft-btn w-full">
            {loading ? 'Регистрация...' : 'Зарегистрироваться'}
          </button>
        </form>

        <div className="mt-4 text-center text-sm text-gray-400">
          Уже есть аккаунт? <Link href="/auth/login" className="text-mc-green hover:underline">Войти</Link>
        </div>
      </div>
    </div>
  );
}
