'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useCart } from '@/contexts/CartContext';
import { useSession } from 'next-auth/react';
import { api } from '@/lib/api';
import { Trash2, ArrowLeft } from 'lucide-react';

export default function CartPage() {
  const { items, removeItem, clearCart, total } = useCart();
  const { data: session } = useSession();
  const router = useRouter();
  const [promoCode, setPromoCode] = useState('');
  const [promoData, setPromoData] = useState<any>(null);
  const [promoError, setPromoError] = useState('');
  const [loading, setLoading] = useState(false);

  const discount = promoData
    ? promoData.type === 'PERCENT'
      ? (total * promoData.value) / 100
      : Math.min(promoData.value, total)
    : 0;
  const finalTotal = Math.max(0, total - discount);

  const applyPromo = async () => {
    setPromoError('');
    try {
      const res = await api.post('/promo/validate', { code: promoCode });
      if (res.data.valid) {
        setPromoData(res.data.promo);
      } else {
        setPromoError(res.data.reason || 'Недействительный промокод');
      }
    } catch {
      setPromoError('Ошибка проверки промокода');
    }
  };

  const checkout = async () => {
    if (!session) {
      router.push('/auth/login?redirect=/shop/cart');
      return;
    }
    setLoading(true);
    try {
      const orderRes = await api.post('/shop/orders', {
        items: items.map(i => ({ productId: i.id, quantity: i.quantity })),
        promoCode: promoCode || undefined,
      });
      const payRes = await api.post(`/payments/create/${orderRes.data.id}`);
      window.location.href = payRes.data.confirmationUrl;
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Ошибка оформления заказа');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="text-6xl mb-4">🛒</div>
        <h2 className="font-minecraft text-xl text-gray-400 mb-6">Корзина пуста</h2>
        <Link href="/shop" className="minecraft-btn inline-block">В магазин</Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-2xl">
      <Link href="/shop" className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Назад в магазин
      </Link>
      <h1 className="font-minecraft text-xl text-mc-green mb-6">🛒 Корзина</h1>

      <div className="space-y-3 mb-6">
        {items.map(item => (
          <div key={item.id} className="mc-panel p-4 flex items-center gap-4">
            <div className="text-3xl">{item.imageUrl ? <img src={item.imageUrl} alt={item.name} className="w-12 h-12 object-cover rounded" /> : '🎁'}</div>
            <div className="flex-1">
              <div className="font-semibold text-white">{item.name}</div>
              <div className="text-mc-gold text-sm">{item.price} ₽ × {item.quantity}</div>
            </div>
            <div className="font-minecraft text-mc-gold">{item.price * item.quantity} ₽</div>
            <button onClick={() => removeItem(item.id)} className="text-red-400 hover:text-red-300">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <div className="mc-panel p-4 mb-6">
        <div className="flex gap-2 mb-2">
          <input
            className="mc-input flex-1"
            placeholder="Промокод"
            value={promoCode}
            onChange={e => setPromoCode(e.target.value.toUpperCase())}
          />
          <button onClick={applyPromo} className="minecraft-btn">Применить</button>
        </div>
        {promoError && <div className="text-red-400 text-sm">{promoError}</div>}
        {promoData && <div className="text-mc-green text-sm">✓ Скидка {promoData.type === 'PERCENT' ? `${promoData.value}%` : `${promoData.value} ₽`}</div>}
      </div>

      <div className="mc-panel p-4 mb-6 space-y-2">
        <div className="flex justify-between text-gray-400">
          <span>Итого:</span><span>{total} ₽</span>
        </div>
        {discount > 0 && (
          <div className="flex justify-between text-mc-green">
            <span>Скидка:</span><span>-{discount.toFixed(2)} ₽</span>
          </div>
        )}
        <div className="flex justify-between text-white font-bold text-lg border-t border-mc-border pt-2">
          <span>К оплате:</span><span className="text-mc-gold font-minecraft">{finalTotal.toFixed(2)} ₽</span>
        </div>
      </div>

      <button onClick={checkout} disabled={loading} className="minecraft-btn w-full text-center text-lg py-4">
        {loading ? 'Обработка...' : '💳 Оплатить'}
      </button>
    </div>
  );
}
