'use client';
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import Link from 'next/link';

export default function CabinetPage() {
  const [profile, setProfile] = useState<any>(null);
  const [linkCode, setLinkCode] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) { router.push('/auth/login'); return; }
    api.get('/users/profile', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => setProfile(r.data))
      .catch(() => router.push('/auth/login'))
      .finally(() => setLoading(false));
  }, [router]);

  const generateCode = async () => {
    const token = localStorage.getItem('token');
    const res = await api.get('/auth/link-code', { headers: { Authorization: `Bearer ${token}` } });
    setLinkCode(res.data);
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-400">Загрузка...</div>;
  if (!profile) return null;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="font-minecraft text-xl text-mc-green mb-8">👤 Личный кабинет</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="mc-panel p-6">
          <h2 className="font-minecraft text-sm text-mc-green mb-4">Профиль</h2>
          <div className="space-y-3">
            {profile.minecraftUsername && (
              <div className="flex items-center gap-3">
                <img
                  src={`https://crafatar.com/avatars/${profile.minecraftUsername}?size=64`}
                  alt={profile.minecraftUsername}
                  className="w-16 h-16 rounded"
                />
                <div>
                  <div className="text-white font-semibold">{profile.minecraftUsername}</div>
                  <div className="text-gray-400 text-sm">{profile.minecraftUuid}</div>
                </div>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-gray-400">Никнейм</span>
              <span className="text-white">{profile.username}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Email</span>
              <span className="text-white">{profile.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Роль</span>
              <span className="text-mc-green">{profile.role}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Баланс</span>
              <span className="text-mc-gold font-minecraft">{profile.balance?.toFixed(2)} ₽</span>
            </div>
          </div>
        </div>

        <div className="mc-panel p-6">
          <h2 className="font-minecraft text-sm text-mc-green mb-4">Привязка Minecraft</h2>
          {profile.minecraftUsername ? (
            <div className="text-mc-green">✓ Аккаунт привязан: {profile.minecraftUsername}</div>
          ) : (
            <div>
              <p className="text-gray-400 text-sm mb-4">
                Для привязки аккаунта зайдите на сервер и введите команду <code className="text-mc-green">/link КОД</code>
              </p>
              {linkCode ? (
                <div className="mc-panel p-4 text-center">
                  <div className="font-minecraft text-2xl text-mc-green">{linkCode.code}</div>
                  <div className="text-gray-400 text-xs mt-1">
                    Истекает: {new Date(linkCode.expiresAt).toLocaleTimeString()}
                  </div>
                </div>
              ) : (
                <button onClick={generateCode} className="minecraft-btn w-full">
                  Получить код
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="mc-panel overflow-hidden">
        <div className="p-4 border-b border-mc-border">
          <h2 className="font-minecraft text-sm text-mc-green">История покупок</h2>
        </div>
        {profile.orders?.length === 0 ? (
          <div className="p-8 text-center text-gray-400">
            Покупок пока нет. <Link href="/shop" className="text-mc-green hover:underline">Перейти в магазин</Link>
          </div>
        ) : (
          <div className="divide-y divide-mc-border">
            {profile.orders?.map((order: any) => (
              <div key={order.id} className="p-4 flex items-center justify-between">
                <div>
                  <div className="text-white text-sm">Заказ #{order.id.slice(0, 8)}</div>
                  <div className="text-gray-400 text-xs">{new Date(order.createdAt).toLocaleDateString('ru-RU')}</div>
                  <div className="text-gray-400 text-xs">{order.items?.map((i: any) => i.product?.name).join(', ')}</div>
                </div>
                <div className="text-right">
                  <div className="text-mc-gold font-minecraft text-sm">{order.finalAmount} ₽</div>
                  <div className={`text-xs mt-1 ${order.status === 'PAID' ? 'text-mc-green' : order.status === 'FAILED' ? 'text-red-400' : 'text-yellow-400'}`}>
                    {order.status === 'PAID' ? '✓ Оплачен' : order.status === 'FAILED' ? '✗ Ошибка' : '⌛ Ожидание'}
                  </div>
                  <div className={`text-xs ${order.deliveryStatus === 'DELIVERED' ? 'text-mc-green' : 'text-gray-500'}`}>
                    {order.deliveryStatus === 'DELIVERED' ? '✓ Выдан' : '⌛ Выдача'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
