'use client';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useEffect, Suspense } from 'react';
import { useCart } from '@/contexts/CartContext';

function SuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');
  const { clearCart } = useCart();

  useEffect(() => {
    clearCart();
  }, [clearCart]);

  return (
    <div className="container mx-auto px-4 py-16 text-center max-w-lg">
      <div className="text-8xl mb-6">🎉</div>
      <h1 className="font-minecraft text-xl text-mc-green mb-4">Спасибо за покупку!</h1>
      <p className="text-gray-400 mb-2">Ваш заказ #{orderId} оплачен.</p>
      <p className="text-gray-400 mb-8">Привилегии будут выданы автоматически при вашем входе на сервер.</p>
      <div className="flex gap-4 justify-center">
        <Link href="/cabinet" className="minecraft-btn">Мой кабинет</Link>
        <Link href="/shop" className="minecraft-btn">Ещё покупки</Link>
      </div>
    </div>
  );
}

export default function ShopSuccessPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-gray-400">Загрузка...</div>}>
      <SuccessContent />
    </Suspense>
  );
}
