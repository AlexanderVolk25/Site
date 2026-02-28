'use client';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default function AdminPage() {
  const [stats, setStats] = useState<any>({});
  
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="font-minecraft text-xl text-mc-green mb-8">⚙️ Админ-панель</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Новости', link: '/admin/news', icon: '📰' },
          { label: 'Магазин', link: '/admin/shop', icon: '🏪' },
          { label: 'Заказы', link: '/admin/orders', icon: '📦' },
          { label: 'Пользователи', link: '/admin/users', icon: '👥' },
          { label: 'Промокоды', link: '/admin/promo', icon: '🎫' },
          { label: 'Тикеты', link: '/admin/tickets', icon: '🎫' },
          { label: 'Аудит', link: '/admin/audit', icon: '📋' },
          { label: 'Настройки', link: '/admin/settings', icon: '⚙️' },
        ].map(item => (
          <Link key={item.label} href={item.link} className="mc-panel p-6 text-center hover:border-mc-green transition-colors group">
            <div className="text-4xl mb-2">{item.icon}</div>
            <div className="text-white group-hover:text-mc-green transition-colors">{item.label}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
