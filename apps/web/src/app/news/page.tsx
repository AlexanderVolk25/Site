'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Search } from 'lucide-react';

export default function NewsPage() {
  const [news, setNews] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    setLoading(true);
    api.get('/news', { params: { search, category, page, limit: 9 } })
      .then(r => { setNews(r.data.items); setTotal(r.data.total); })
      .finally(() => setLoading(false));
  }, [search, category, page]);

  useEffect(() => {
    api.get('/news/categories').then(r => setCategories(r.data));
  }, []);

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="font-minecraft text-2xl text-mc-green mb-8">📰 Новости</h1>
      
      <div className="flex flex-wrap gap-4 mb-8">
        <div className="relative flex-1 min-w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            className="mc-input pl-10"
            placeholder="Поиск новостей..."
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
        <select
          className="mc-input w-auto"
          value={category}
          onChange={e => { setCategory(e.target.value); setPage(1); }}
        >
          <option value="">Все категории</option>
          {categories.map(c => (
            <option key={c.id} value={c.slug}>{c.name}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="text-center text-gray-400 py-12">Загрузка...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {news.map(item => (
            <Link key={item.id} href={`/news/${item.slug}`} className="mc-panel p-4 hover:border-mc-green transition-colors group">
              {item.imageUrl && (
                <img src={item.imageUrl} alt={item.title} className="w-full h-40 object-cover mb-4 rounded" />
              )}
              {item.category && (
                <span className="text-xs text-mc-green font-minecraft">{item.category.name}</span>
              )}
              <h2 className="text-white font-semibold mt-2 mb-2 group-hover:text-mc-green transition-colors">{item.title}</h2>
              <p className="text-gray-400 text-sm line-clamp-3">{item.excerpt}</p>
              <div className="mt-3 text-xs text-gray-500">
                {new Date(item.publishedAt).toLocaleDateString('ru-RU')}
              </div>
            </Link>
          ))}
        </div>
      )}

      {news.length === 0 && !loading && (
        <div className="text-center text-gray-400 py-12">Новостей не найдено</div>
      )}
    </div>
  );
}
