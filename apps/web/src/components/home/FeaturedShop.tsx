'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { useCart } from '@/contexts/CartContext';

export function FeaturedShop() {
  const [products, setProducts] = useState<any[]>([]);
  const { addItem } = useCart();

  useEffect(() => {
    api.get('/shop/products/featured').then(r => setProducts(r.data)).catch(() => {});
  }, []);

  if (products.length === 0) return null;

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-minecraft text-sm text-mc-green">🏪 Популярные товары</h2>
        <Link href="/shop" className="text-gray-400 hover:text-white text-sm transition-colors">Все товары →</Link>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {products.slice(0, 3).map(product => (
          <div key={product.id} className="mc-panel p-4 flex flex-col">
            <div className="w-full h-32 bg-mc-dark flex items-center justify-center mb-3 rounded text-5xl">
              {product.imageUrl ? <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover rounded" /> : '🎁'}
            </div>
            <h3 className="font-semibold text-white mb-1">{product.name}</h3>
            <p className="text-gray-400 text-sm flex-1 mb-3 line-clamp-2">{product.description}</p>
            <div className="flex items-center justify-between">
              <span className="font-minecraft text-mc-gold text-sm">{product.price} ₽</span>
              <button onClick={() => addItem(product)} className="minecraft-btn text-xs py-2 px-3">В корзину</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
