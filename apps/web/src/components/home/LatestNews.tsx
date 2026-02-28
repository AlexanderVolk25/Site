'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';

export function LatestNews() {
  const [news, setNews] = useState<any[]>([]);

  useEffect(() => {
    api.get('/news', { params: { limit: 3 } }).then(r => setNews(r.data.items || [])).catch(() => {});
  }, []);

  if (news.length === 0) return null;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-minecraft text-sm text-mc-green">📰 Последние новости</h2>
        <Link href="/news" className="text-gray-400 hover:text-white text-sm transition-colors">Все новости →</Link>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {news.map(item => (
          <Link key={item.id} href={`/news/${item.slug}`} className="mc-panel p-4 hover:border-mc-green transition-colors group">
            <div className="text-mc-green text-xs font-minecraft mb-2">{item.category?.name || 'Новости'}</div>
            <h3 className="text-white font-semibold group-hover:text-mc-green transition-colors mb-2 line-clamp-2">{item.title}</h3>
            <p className="text-gray-400 text-sm line-clamp-3">{item.excerpt}</p>
            <div className="mt-3 text-xs text-gray-500">{new Date(item.publishedAt).toLocaleDateString('ru-RU')}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
