'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { useCart } from '@/contexts/CartContext';
import { ShoppingCart } from 'lucide-react';

export default function ShopPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [selectedCat, setSelectedCat] = useState('');
  const [loading, setLoading] = useState(true);
  const { addItem, items } = useCart();

  useEffect(() => {
    api.get('/shop/categories').then(r => setCategories(r.data));
  }, []);

  useEffect(() => {
    setLoading(true);
    api.get('/shop/products', { params: selectedCat ? { category: selectedCat } : {} })
      .then(r => setProducts(r.data))
      .finally(() => setLoading(false));
  }, [selectedCat]);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-minecraft text-2xl text-mc-green">🏪 Магазин</h1>
        <Link href="/shop/cart" className="flex items-center gap-2 minecraft-btn">
          <ShoppingCart className="w-4 h-4" />
          Корзина ({items.length})
        </Link>
      </div>

      <div className="flex gap-2 mb-6 flex-wrap">
        <button
          onClick={() => setSelectedCat('')}
          className={`px-4 py-2 border-2 transition-colors ${!selectedCat ? 'border-mc-green bg-mc-green/20 text-mc-green' : 'border-mc-border text-gray-400 hover:border-mc-green'}`}
        >
          Все
        </button>
        {categories.map(cat => (
          <button
            key={cat.id}
            onClick={() => setSelectedCat(cat.slug)}
            className={`px-4 py-2 border-2 transition-colors ${selectedCat === cat.slug ? 'border-mc-green bg-mc-green/20 text-mc-green' : 'border-mc-border text-gray-400 hover:border-mc-green'}`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center text-gray-400 py-12">Загрузка...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map(product => (
            <div key={product.id} className="mc-panel p-4 flex flex-col">
              {product.imageUrl ? (
                <img src={product.imageUrl} alt={product.name} className="w-full h-40 object-cover mb-4 rounded" />
              ) : (
                <div className="w-full h-40 bg-mc-dark flex items-center justify-center mb-4 rounded text-4xl">🎁</div>
              )}
              <h3 className="font-semibold text-white mb-2">{product.name}</h3>
              <p className="text-gray-400 text-sm flex-1 mb-4 line-clamp-2">{product.description}</p>
              <div className="flex items-center justify-between mb-3">
                <div>
                  {product.oldPrice && (
                    <span className="text-gray-500 line-through text-sm mr-2">{product.oldPrice} ₽</span>
                  )}
                  <span className="text-mc-gold font-minecraft text-sm">{product.price} ₽</span>
                </div>
                {product.featured && (
                  <span className="text-xs bg-mc-green/20 text-mc-green px-2 py-1 border border-mc-green">ХИТ</span>
                )}
              </div>
              <button
                onClick={() => addItem(product)}
                className="minecraft-btn w-full text-center"
              >
                В корзину
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
