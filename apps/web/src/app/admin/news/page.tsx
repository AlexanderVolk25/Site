'use client';
import { useState, useEffect } from 'react';
import { api } from '@/lib/api';

export const dynamic = 'force-dynamic';

export default function AdminNewsPage() {
  const [news, setNews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadNews = () => {
    const token = localStorage.getItem('token');
    setLoading(true);
    api.get('/news', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => setNews(r.data.items || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadNews(); }, []);

  const deleteNews = async (id: string) => {
    if (!confirm('Удалить новость?')) return;
    const token = localStorage.getItem('token');
    await api.delete(`/news/${id}`, { headers: { Authorization: `Bearer ${token}` } });
    loadNews();
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="font-minecraft text-xl text-mc-green">📰 Управление новостями</h1>
        <button className="minecraft-btn">+ Новая новость</button>
      </div>
      <div className="mc-panel overflow-hidden">
        <table className="w-full">
          <thead className="border-b border-mc-border">
            <tr>
              <th className="p-4 text-left text-gray-400">Заголовок</th>
              <th className="p-4 text-left text-gray-400">Категория</th>
              <th className="p-4 text-left text-gray-400">Статус</th>
              <th className="p-4 text-left text-gray-400">Дата</th>
              <th className="p-4"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-mc-border">
            {news.map(item => (
              <tr key={item.id}>
                <td className="p-4 text-white">{item.title}</td>
                <td className="p-4 text-gray-400">{item.category?.name || '—'}</td>
                <td className="p-4">
                  <span className={`px-2 py-1 text-xs ${item.published ? 'bg-mc-green/20 text-mc-green' : 'bg-gray-700 text-gray-400'}`}>
                    {item.published ? 'Опубликовано' : 'Черновик'}
                  </span>
                </td>
                <td className="p-4 text-gray-400 text-sm">{new Date(item.createdAt).toLocaleDateString('ru-RU')}</td>
                <td className="p-4">
                  <button onClick={() => deleteNews(item.id)} className="text-red-400 hover:text-red-300 text-sm">Удалить</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
